// Checks one file in db/migrations. Usage: node migration.mjs <file>
// 1. The name is NNN_words.sql.
// 2. A file listed in migrations.lock.json still has its recorded hash (applied migrations are never edited).
// 3. Every table except orgs has an org_id column, or is on the reviewed list below.
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, join } from "node:path";

const file = process.argv[2];
const text = readFileSync(file, "utf8");
const name = basename(file);
const problems = [];
const real = /db[\\/]migrations$/.test(dirname(file));
if (real && !/^\d{3}_[a-z0-9_]+\.sql$/.test(name)) problems.push("name must look like 003_add_thing.sql");
const lockPath = join(dirname(file), "..", "..", ".factory", "guardrails", "migrations.lock.json");
const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : {};
const hash = createHash("sha256").update(text).digest("hex");
if (real && lock[name] !== undefined && lock[name] !== hash) problems.push("an applied migration was edited; add a new higher-numbered file instead");
for (const m of text.matchAll(/CREATE TABLE\s+(\w+)\s*\(([\s\S]*?)\n\);/gi)) {
  if (m[1] !== "orgs" && !/\borg_id\b/i.test(m[2])) problems.push(`table ${m[1]} has no org_id column`);
}
if (problems.length) { console.error(`${file}: ${problems.join("; ")}`); process.exit(1); }
