// Usage: node eslint-rule.mjs <ruleId> [path...]
// Runs the repo's ESLint config and fails when the named rule reports anything.
import { spawnSync } from "node:child_process";

const [ruleId, ...paths] = process.argv.slice(2);
if (!ruleId) {
  console.error("usage: eslint-rule.mjs <ruleId> [path...]");
  process.exit(2);
}
const targets = paths.length > 0 ? paths : ["lib", "app", "components"];
const run = spawnSync("npx", ["eslint", "-f", "json", ...targets], {
  encoding: "utf8",
  shell: process.platform === "win32",
  maxBuffer: 64 * 1024 * 1024,
});
let results;
try {
  results = JSON.parse(run.stdout);
} catch {
  console.error(run.stdout || run.stderr || "eslint produced no JSON output");
  process.exit(2);
}
let count = 0;
for (const file of results) {
  for (const m of file.messages) {
    if (m.ruleId !== ruleId) continue;
    count += 1;
    console.error(`${file.filePath}:${m.line}:${m.column} ${ruleId}: ${m.message}`);
  }
}
if (count > 0) {
  console.error(`${count} violation(s) of ${ruleId}`);
  process.exit(1);
}
console.log(`ok: no violations of ${ruleId}`);
