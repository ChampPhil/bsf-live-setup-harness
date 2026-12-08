// Sandbox-only second org so cross-org isolation can be exercised. Safe to repeat: clears and rewrites it.
import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";

const salt = randomBytes(16).toString("hex");
const hash = `scrypt$${salt}$${scryptSync("beta-pass", salt, 32).toString("hex")}`;
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("DELETE FROM users WHERE email = 'bob@beta.test'");
  await client.query("DELETE FROM orgs WHERE name = 'Beta Studio'");
  const org = (await client.query("INSERT INTO orgs (name) VALUES ('Beta Studio') RETURNING id")).rows[0].id;
  await client.query("INSERT INTO users (org_id, email, name, password_hash) VALUES ($1, 'bob@beta.test', 'Bob Baker', $2)", [org, hash]);
  const cust = (await client.query("INSERT INTO customers (org_id, name, email) VALUES ($1, 'Umbrella Ltd', 'ap@umbrella.test') RETURNING id", [org])).rows[0].id;
  await client.query("INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on, sent_at) VALUES ($1, $2, 'BETA-2001', 'sent', 70000, '2026-11-25', '2026-11-10T15:00:00Z')", [org, cust]);
  await client.query("INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, 'BETA-2002', 'draft', 25000, '2027-01-10')", [org, cust]);
  await client.query("COMMIT");
  console.log("seeded Beta Studio: bob@beta.test / beta-pass, invoices BETA-2001, BETA-2002");
} catch (err) {
  await client.query("ROLLBACK");
  throw err;
} finally {
  await client.end();
}
