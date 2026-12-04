const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const { transpileProject } = require("typescript-to-lua");

function writeOutput(filename, text) {
  const directory = path.dirname(filename);
  fs.mkdirSync(directory, { recursive: true });
  const stage = fs.mkdtempSync(path.join(directory, ".build-"));
  try {
    const staged = path.join(stage, path.basename(filename));
    fs.writeFileSync(staged, text);
    fs.renameSync(staged, filename);
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

function compile() {
  // TypeScriptToLua can offer an empty bundle to writeFile alongside errors.
  const outputs = new Map();
  const result = transpileProject(path.resolve("tsconfig.json"), undefined, (file, text, bom) => {
    outputs.set(file, bom ? "\uFEFF" + text : text);
  });
  if (result.diagnostics.length) {
    process.stdout.write(ts.formatDiagnostics(result.diagnostics, {
      getCanonicalFileName: file => file,
      getCurrentDirectory: () => process.cwd(),
      getNewLine: () => "\n",
    }));
  }
  if (result.emitSkipped || result.diagnostics.some(issue => issue.category === ts.DiagnosticCategory.Error)) {
    process.exitCode = 1;
    return;
  }
  for (const [filename, text] of outputs) writeOutput(filename, text);
}

try {
  compile();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
