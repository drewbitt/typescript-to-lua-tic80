import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { watch } from "chokidar";

const buildScript = fileURLToPath(new URL("./compile.js", import.meta.url));
const root = process.cwd();
const ignoredDirectories = new Set([".git", ".local", "dist", "node_modules", "TIC-80"]);
const inputs = new Set([
  "assets.lua",
  "tsconfig.json",
  path.join("scripts", "compile.js"),
  path.join("scripts", "tic80-plugin.js"),
]);

function isInput(filename) {
  return /\.(tsx?|[cm]ts)$/i.test(filename) || inputs.has(filename);
}

const watcher = watch(root, {
  ignoreInitial: true,
  awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 25 },
  ignored(filename, stats) {
    const relative = path.relative(root, filename);
    return relative.split(path.sep).some(part => ignoredDirectories.has(part))
      || (Boolean(stats?.isFile()) && !isInput(relative));
  },
});

let compiler;
let pending = false;
let stopping = false;

function rebuild() {
  if (stopping) return;
  if (compiler) {
    pending = true;
    return;
  }

  pending = false;
  console.log("[dev] Building index.lua");
  compiler = spawn(process.execPath, [buildScript], { stdio: "inherit" });
  compiler.on("error", error => console.error(error.message));
  compiler.once("close", status => {
    compiler = undefined;
    console.log(status === 0 ? "[dev] Wrote index.lua" : "[dev] Build failed");
    if (pending) rebuild();
  });
}

watcher.on("ready", rebuild);
watcher.on("all", (event, filename) => {
  if (["add", "change", "unlink"].includes(event) && isInput(path.relative(root, filename))) {
    rebuild();
  }
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    stopping = true;
    compiler?.kill(signal);
    void watcher.close();
  });
}
