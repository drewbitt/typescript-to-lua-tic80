const { spawnSync } = require("node:child_process");

function runTic80(args, options) {
  const executable = process.env.TIC80_BIN || "tic80";
  const result = spawnSync(executable, args, { encoding: "utf8", ...options });
  if (result.error?.code === "ENOENT") {
    throw new Error(`Can't find ${executable}. Set TIC80_BIN to the TIC-80 Pro executable.`);
  }
  if (result.error) throw result.error;
  const output = [result.stdout, result.stderr].filter(Boolean).join("\n");
  if (result.status !== 0) {
    throw new Error(output.trim() || `TIC-80 stopped with ${result.signal ?? result.status}.`);
  }
  return output;
}

if (require.main === module) {
  const args = process.argv[2] === "assets"
    ? ["--cmd", "load assets.lua"]
    : ["--keepcmd", "--cmd", "load index.lua & run"];
  try {
    runTic80(["--skip", "--fs=.", ...args], { stdio: "inherit" });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { runTic80 };
