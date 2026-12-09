// Mints a next-auth JWT session cookie for the seeded demo user, the way
// lib/auth.ts's jwt/session callbacks shape the token.
import pg from "pg";
import { encode } from "next-auth/jwt";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query("SELECT id, org_id, name, email FROM users WHERE email = 'alice@acme.test'");
await client.end();
if (rows.length === 0) throw new Error("demo user missing; run the seed first");
const u = rows[0];
const value = await encode({
  token: { sub: String(u.id), name: u.name, email: u.email, userId: u.id, orgId: u.org_id },
  secret: process.env.NEXTAUTH_SECRET,
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value, httpOnly: true, sameSite: "Lax" }] }));
