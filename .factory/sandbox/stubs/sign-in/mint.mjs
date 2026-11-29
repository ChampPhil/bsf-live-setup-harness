// Prints a next-auth JWT session cookie for the seeded demo user, made the way
// next-auth's jwt strategy does, signed with the sandbox's own NEXTAUTH_SECRET.
import { encode } from "next-auth/jwt";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const row = (await client.query("SELECT id, org_id, name, email FROM users WHERE email = 'alice@acme.test'")).rows[0];
await client.end();
if (!row) throw new Error("seeded user not found");
const token = await encode({
  secret: process.env.NEXTAUTH_SECRET,
  token: { name: row.name, email: row.email, sub: String(row.id), userId: Number(row.id), orgId: Number(row.org_id) },
});
console.log(JSON.stringify({ cookies: [{ name: "next-auth.session-token", value: token, path: "/", httpOnly: true, sameSite: "Lax" }] }));
