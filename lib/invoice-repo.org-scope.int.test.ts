// Runs against a real Postgres when DATABASE_URL is set. Creates its own orgs and removes them afterwards.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db, query } from "./db";
import { listInvoices } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

async function seedOrg(name: string, invoiceCount: number): Promise<number> {
  const orgs = await query<{ id: number }>("INSERT INTO orgs (name) VALUES ($1) RETURNING id", [name]);
  const orgId = orgs[0]?.id;
  if (orgId === undefined) throw new Error("org insert failed");
  const customers = await query<{ id: number }>(
    "INSERT INTO customers (org_id, name, email) VALUES ($1, 'Count Customer', 'count@test.example') RETURNING id",
    [orgId],
  );
  const customerId = customers[0]?.id;
  if (customerId === undefined) throw new Error("customer insert failed");
  await query(
    `INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on)
     SELECT $1, $2, 'CNT-' || n, 'draft', 1000, '2026-12-01' FROM generate_series(1, $3::int) AS n`,
    [orgId, customerId, invoiceCount],
  );
  return orgId;
}

describe.skipIf(!hasDb)("listInvoices is scoped to one org", () => {
  let orgA = 0;
  let orgB = 0;

  beforeAll(async () => {
    orgA = await seedOrg("Count Test Org A", 12);
    orgB = await seedOrg("Count Test Org B", 3);
  });

  afterAll(async () => {
    await query("DELETE FROM invoices WHERE org_id = ANY($1::int[])", [[orgA, orgB]]);
    await query("DELETE FROM orgs WHERE id = ANY($1::int[])", [[orgA, orgB]]);
    await db().end();
  });

  it("returns only each org's own invoices", async () => {
    expect((await listInvoices(orgA)).length).toBe(12);
    expect((await listInvoices(orgB)).length).toBe(3);
  });
});
