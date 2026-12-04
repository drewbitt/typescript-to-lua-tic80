const fs = require("node:fs");
const path = require("node:path");
const { inflateSync } = require("node:zlib");
const { unzipSync, zipSync } = require("fflate");
const { runTic80 } = require("./tic80");

const targets = {
  linux: { command: "linux", suffix: "-linux", signature: Buffer.from("\x7fELF") },
  windows: { command: "win", suffix: "-windows.exe", signature: Buffer.from("MZ") },
  web: { command: "html", suffix: "-web.zip" },
};

function cartName(source) {
  const title = source.match(/^--[ \t]*title:[ \t]*(.+)$/im)?.[1] ?? "";
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-|-$/g, "");
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(slug)) return `game-${slug}`;
  return slug || "game";
}

function readArtifact(filename) {
  const bytes = fs.readFileSync(filename);
  if (!bytes.length) throw new Error(`${path.basename(filename)} is empty.`);
  return bytes;
}

function checkNative(bytes, signature, cart) {
  const marker = Buffer.from("TIC.CART");
  const header = bytes.lastIndexOf(marker, bytes.length - 16);
  if (!bytes.subarray(0, signature.length).equals(signature) || header < 0
      || bytes.readInt32LE(header + 8) !== header
      || bytes.readInt32LE(header + 12) !== bytes.length - header - 16
      || !inflateSync(bytes.subarray(header + 16)).equals(cart)) {
    throw new Error("The native player does not contain the expected cartridge.");
  }
}

function normalizeWeb(filename, bytes, cart) {
  const archive = unzipSync(bytes);
  if (!archive["index.html"]?.length || !archive["tic80.js"]?.length
      || !Object.keys(archive).some(name => name.endsWith(".wasm") && archive[name].length)
      || !archive["cart.tic"] || !cart.equals(archive["cart.tic"])) {
    throw new Error("The browser ZIP is missing its player or cartridge.");
  }
  // Some TIC-80 releases append the page and cart with mode 000.
  fs.writeFileSync(filename, zipSync(archive, {
    os: 3,
    attrs: 0o100644 * 65536,
    mtime: new Date(1980, 0, 1),
  }));
}

function exportGame(requested) {
  const selected = [...new Set(requested)].filter(name => name !== "cart");
  if (selected.some(name => !Object.hasOwn(targets, name))) {
    throw new Error("Usage: pnpm export [cart] [linux] [windows] [web]");
  }

  const source = fs.readFileSync("index.lua", "utf8");
  const basename = cartName(source);
  const cartFile = `${basename}.tic`;
  const outputs = selected.map(name => ({ ...targets[name], name, file: basename + targets[name].suffix }));
  const dist = path.resolve("dist");
  fs.mkdirSync(dist, { recursive: true });
  const stage = fs.mkdtempSync(path.join(dist, ".export-"));

  try {
    fs.writeFileSync(path.join(stage, "index.lua"), source);
    const commands = [
      "load index.lua",
      `save ${cartFile}`,
      ...outputs.map(({ command, file }) => `export ${command} ${file} alone=1`),
      "exit",
    ];
    const log = runTic80(["--cli", "--skip", `--fs=${stage}`, "--cmd", commands.join(" & ")], {
      timeout: 90_000,
      killSignal: "SIGKILL",
    });

    try {
      if (!log.includes("cart index.lua loaded!")) {
        throw new Error("TIC-80 could not load the Lua project. Use TIC-80 Pro.");
      }
      if (!log.includes(`cart ${cartFile} saved!`)) {
        throw new Error(`TIC-80 could not save ${cartFile}.`);
      }
      const cart = readArtifact(path.join(stage, cartFile));
      for (const { name, file, signature } of outputs) {
        const filename = path.join(stage, file);
        const bytes = readArtifact(filename);
        if (name === "web") normalizeWeb(filename, bytes, cart);
        else checkNative(bytes, signature, cart);
      }
    } catch (error) {
      throw new Error(`${error.message}\n${log.trim()}`, { cause: error });
    }

    for (const file of [cartFile, ...outputs.map(output => output.file)]) {
      const destination = path.join(dist, file);
      fs.renameSync(path.join(stage, file), destination);
      console.log(`Wrote ${path.relative(process.cwd(), destination)}`);
    }
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

try {
  exportGame(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
