// Static check for one migration file: every table that holds an organisation's data must have an org_id column.
// Usage: node migration-org-id.mjs <file.sql>
import { readFileSync } from "node:fs";

const ORG_TABLES = ["customers", "invoices", "payments", "email_log"];
const sql = readFileSync(process.argv[2], "utf8");
let bad = 0;
for (const t of ORG_TABLES) {
  const m = new RegExp(`CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?${t}\\s*\\(([\\s\\S]*?)\\n\\);`, "i").exec(sql);
  if (m && !/\borg_id\b/i.test(m[1])) { console.error(`table ${t} has no org_id column`); bad++; }
}
if (/ALTER\s+TABLE\s+\w+\s+DROP\s+COLUMN\s+(?:IF\s+EXISTS\s+)?org_id\b/i.test(sql)) { console.error("a migration drops an org_id column"); bad++; }
process.exit(bad === 0 ? 0 : 1);
