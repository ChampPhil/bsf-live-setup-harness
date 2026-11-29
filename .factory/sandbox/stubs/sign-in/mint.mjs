// Mints a next-auth JWT session cookie for the seeded demo user, the way
// next-auth does after a successful credentials sign-in.
import { encode } from "next-auth/jwt";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const row = (await client.query("SELECT id, org_id, name, email FROM users WHERE email = 'alice@acme.test'")).rows[0];
await client.end();
if (!row) throw new Error("demo user not seeded");
const value = await encode({
  token: { name: row.name, email: row.email, sub: String(row.id), userId: row.id, orgId: row.org_id },
  secret: process.env.NEXTAUTH_SECRET,
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value, path: "/", httpOnly: true, sameSite: "Lax" }] }));
