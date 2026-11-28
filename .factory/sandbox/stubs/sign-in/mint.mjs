// Prints a next-auth JWT session cookie for the seeded demo user, signed with the sandbox's NEXTAUTH_SECRET.
import { createRequire } from "node:module";
const require = createRequire(`${process.cwd()}/package.json`);
const { encode } = require("next-auth/jwt");
const pg = require("pg");

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query("SELECT id, org_id, name, email FROM users WHERE email = $1", ["alice@acme.test"]);
await client.end();
if (rows.length === 0) {
  console.error("seeded user alice@acme.test not found");
  process.exit(1);
}
const u = rows[0];
const value = await encode({
  token: { name: u.name, email: u.email, sub: String(u.id), userId: u.id, orgId: u.org_id },
  secret: process.env.NEXTAUTH_SECRET,
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value, httpOnly: true, sameSite: "Lax" }] }));
