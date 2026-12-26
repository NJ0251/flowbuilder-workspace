// Runs every suite at the same time (each has its own ports and accounts),
// then prints their output one after another.
import { spawn } from "node:child_process";

const SUITES = {
  unit: ["--test", "unit.test.js"],
  api: ["api.js"],
  editor: ["editor.js"],
  export: ["export.js"],
};

const runSuite = ([name, args]) =>
  new Promise((resolve) => {
    let output = "";
    const child = spawn(process.execPath, args, { cwd: import.meta.dirname });
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("close", (code) => resolve({ name, code, output }));
  });

const results = await Promise.all(Object.entries(SUITES).map(runSuite));
for (const { name, output } of results) console.log(`\n== ${name}\n${output.trimEnd()}`);

console.log();
for (const { name, code } of results) console.log(`${code === 0 ? "ok    " : "FAILED"} ${name}`);
process.exit(results.some(({ code }) => code !== 0) ? 1 : 0);
