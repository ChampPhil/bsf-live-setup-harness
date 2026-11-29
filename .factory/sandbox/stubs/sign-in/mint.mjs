// Prints a next-auth JWT session cookie for the seeded demo user, signed with the sandbox's NEXTAUTH_SECRET.
import { encode } from "next-auth/jwt";
import pg from "pg";

const email = "alice@acme.test";
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const row = (await client.query("SELECT id, org_id, name FROM users WHERE email = $1", [email])).rows[0];
await client.end();
if (!row) throw new Error("demo user not seeded");
const value = await encode({
  secret: process.env.NEXTAUTH_SECRET,
  token: { name: row.name, email, sub: String(row.id), userId: Number(row.id), orgId: Number(row.org_id) },
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value, path: "/", httpOnly: true, sameSite: "Lax" }] }));
