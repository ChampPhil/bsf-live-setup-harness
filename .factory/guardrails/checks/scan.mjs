// Small repo scans that back the static guardrails.  Usage: node scan.mjs <check>
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const check = process.argv[2];
const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
const sources = tracked.filter((f) => /\.(ts|tsx|mjs)$/.test(f) && !f.startsWith(".factory/") && !f.startsWith("node_modules/"));
const fail = [];

function lines(file) {
  return readFileSync(file, "utf8").split("\n");
}

if (check === "no-committed-env") {
  for (const f of tracked) {
    const name = f.split("/").pop() ?? "";
    if (/^\.env(\..+)?$/.test(name) && name !== ".env.example") fail.push(`${f}: environment file is committed`);
  }
} else if (check === "env-example-complete") {
  const documented = new Set(
    readFileSync(".env.example", "utf8").split("\n").map((l) => /^\s*#?\s*([A-Z][A-Z0-9_]*)=/.exec(l)?.[1]).filter(Boolean),
  );
  const framework = new Set(["NODE_ENV", "NEXT_RUNTIME", "CI"]);
  for (const f of sources) {
    lines(f).forEach((line, i) => {
      for (const m of line.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) {
        const key = m[1];
        if (!documented.has(key) && !framework.has(key)) fail.push(`${f}:${i + 1}: ${key} is not in .env.example`);
      }
    });
  }
} else if (check === "no-lint-suppressions") {
  for (const f of sources) {
    lines(f).forEach((line, i) => {
      if (/eslint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error/.test(line)) fail.push(`${f}:${i + 1}: lint or type suppression`);
    });
  }
} else if (check === "sql-parameterised") {
  for (const f of sources.filter((p) => /^(lib|app)\//.test(p) && !/\.test\.ts$/.test(p))) {
    const text = readFileSync(f, "utf8");
    for (const m of text.matchAll(/\bquery(?:<[^>]*>)?\(\s*`([^`]*)`/g)) {
      if (/\$\{(?!SELECT\b)/.test(m[1])) {
        const line = text.slice(0, m.index).split("\n").length;
        fail.push(`${f}:${line}: SQL built with string interpolation; use $1 placeholders`);
      }
    }
  }
} else if (check === "db-scripts-wait-for-db") {
  // Only scripts/db-connect.mjs may open a raw pg client; it retries while a
  // fresh Postgres is still starting. Other scripts must call its connect().
  for (const f of sources.filter((p) => p.startsWith("scripts/") && p !== "scripts/db-connect.mjs")) {
    lines(f).forEach((line, i) => {
      if (/new\s+(pg\.)?(Client|Pool)\s*\(|\.connect\(\s*\)/.test(line) || /from\s+["']pg["']/.test(line)) {
        fail.push(`${f}:${i + 1}: open the database with connect() from scripts/db-connect.mjs, not pg directly`);
      }
    });
  }
} else {
  console.error(`unknown check: ${check}`);
  process.exit(2);
}

if (fail.length > 0) {
  console.error(fail.join("\n"));
  console.error(`${fail.length} violation(s) of ${check}`);
  process.exit(1);
}
console.log(`ok: ${check}`);
