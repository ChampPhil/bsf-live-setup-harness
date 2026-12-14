// Runs one Ledgerly ESLint rule on one example file, as if it lived at a given repo path.
// Usage: node run-rule.mjs <rule-name> <virtual-repo-path> <example-file>
// Exits 1 when the rule reports anything, 0 when it is clean.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";

const [rule, virtualPath, example] = process.argv.slice(2);
const root = resolve(dirname(new URL(import.meta.url).pathname), "..", "..", "..");
const require = createRequire(join(root, "package.json"));
const { ESLint } = require("eslint");
const tseslint = require("typescript-eslint");
const { default: plugin } = await import(pathToFileURL(join(root, ".factory/guardrails/eslint/ledgerly-plugin.mjs")).href);
const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: true,
  overrideConfig: [{
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { ledgerly: plugin },
    rules: { [`ledgerly/${rule}`]: "error" },
  }],
});
const [result] = await eslint.lintText(readFileSync(example, "utf8"), { filePath: join(root, virtualPath) });
for (const m of result.messages) console.error(`${virtualPath}:${m.line} ${m.message}`);
process.exit(result.messages.length > 0 ? 1 : 0);
