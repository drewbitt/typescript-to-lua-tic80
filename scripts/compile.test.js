const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

test("a compiler error preserves the last successful cartridge", t => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), "tic80-compile-"));
  t.after(() => fs.rmSync(project, { recursive: true, force: true }));

  const config = {
    compilerOptions: { target: "ESNext", noEmitOnError: true, strict: true, types: [] },
    tstl: { luaTarget: "5.3", luaBundle: "index.lua", luaBundleEntry: "index.ts" },
  };
  fs.writeFileSync(path.join(project, "tsconfig.json"), JSON.stringify(config));
  fs.writeFileSync(path.join(project, "index.ts"), 'export const count: number = "invalid";\n');
  const cart = path.join(project, "index.lua");
  const previous = "return {}\n";
  fs.writeFileSync(cart, previous);

  const result = spawnSync(process.execPath, [path.join(__dirname, "compile.js")], {
    cwd: project,
    encoding: "utf8",
  });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stdout, /error TS2322/);
  assert.equal(fs.readFileSync(cart, "utf8"), previous);
});
