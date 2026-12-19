// Usage: node seed-violation.mjs <money|invoices>
// Copies the real module, injects a known bug, and runs the matching proof against the broken copy.
// Exits with the proof's own status: non-zero means the proof caught the bug, which is the expected result.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const which = process.argv[2];
const cases = {
  money: {
    source: "lib/money.ts",
    proof: ".factory/guardrails/formal/money.formal.test.ts",
    env: "MONEY_MODULE",
    // Cents shown with one digit: 1205 becomes "12.5".
    mutate: (t) => t.replace('String(abs % 100).padStart(2, "0")', "String(abs % 100)"),
  },
  invoices: {
    source: "lib/invoices.ts",
    proof: ".factory/guardrails/formal/invoices.formal.test.ts",
    env: "INVOICES_MODULE",
    // Drafts leak into the export.
    mutate: (t) => t.replace('inv.status === "sent" || inv.status === "paid"', "true"),
  },
};
const c = cases[which];
if (!c) {
  console.error("usage: seed-violation.mjs <money|invoices>");
  process.exit(2);
}
const dir = ".factory/guardrails/.seeded";
mkdirSync(dir, { recursive: true });
const original = readFileSync(c.source, "utf8");
const broken = c.mutate(original);
if (broken === original) {
  console.error(`seed-violation: the injected bug did not change ${c.source}; update this script`);
  process.exit(2);
}
const copy = `${dir}/${which}.ts`;
// The broken copy imports siblings by relative path, so point those at the real lib/.
writeFileSync(copy, broken.replace(/from "\.\/(\w+)"/g, 'from "@/lib/$1"'));
const run = spawnSync("npx", ["vitest", "run", c.proof], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, [c.env]: `@/.factory/guardrails/.seeded/${which}` },
});
rmSync(dir, { recursive: true, force: true });
process.exit(run.status === 0 ? 0 : run.status ?? 1);
