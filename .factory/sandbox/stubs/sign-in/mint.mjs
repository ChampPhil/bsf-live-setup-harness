// Mints a next-auth JWT session cookie for the seeded demo user, the way
// next-auth's credentials sign-in does (jwt strategy, signed with NEXTAUTH_SECRET).
import { encode } from "next-auth/jwt";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query("SELECT id, org_id, name, email FROM users WHERE email = 'alice@acme.test'");
await client.end();
if (rows.length === 0) throw new Error("demo user is not seeded");
const u = rows[0];
const token = await encode({
  secret: process.env.NEXTAUTH_SECRET,
  token: { name: u.name, email: u.email, sub: String(u.id), userId: Number(u.id), orgId: Number(u.org_id) },
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value: token, httpOnly: true, sameSite: "Lax" }] }));
