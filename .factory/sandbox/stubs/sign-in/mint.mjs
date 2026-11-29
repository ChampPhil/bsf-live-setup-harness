// Mints a next-auth JWT session cookie for the seeded demo user, the way
// lib/auth.ts does after a successful credentials sign-in. Run from the repo root.
import pg from "pg";
import jwt from "next-auth/jwt";

const { encode } = jwt;
const secret = process.env.NEXTAUTH_SECRET;
if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const row = (await client.query("SELECT id, org_id, name, email FROM users WHERE email = 'alice@acme.test'")).rows[0];
await client.end();
if (!row) throw new Error("demo user is not seeded");
const value = await encode({
  secret,
  token: { name: row.name, email: row.email, sub: String(row.id), userId: Number(row.id), orgId: Number(row.org_id) },
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value, path: "/", httpOnly: true, sameSite: "Lax" }] }));
