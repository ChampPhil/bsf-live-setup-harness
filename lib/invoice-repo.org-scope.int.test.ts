// Runs against a real Postgres when DATABASE_URL is set.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "./db";
import { listInvoices } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("listInvoices is scoped to one org", () => {
  const orgIds: number[] = [];

  async function seedOrg(name: string, invoiceCount: number): Promise<number> {
    const org = await db().query<{ id: number }>(
      "INSERT INTO orgs (name) VALUES ($1) RETURNING id",
      [name],
    );
    const orgId = org.rows[0]?.id;
    if (orgId === undefined) throw new Error("org insert failed");
    orgIds.push(orgId);
    const customer = await db().query<{ id: number }>(
      "INSERT INTO customers (org_id, name, email) VALUES ($1, $2, $3) RETURNING id",
      [orgId, `${name} Customer`, "c@count.test"],
    );
    const customerId = customer.rows[0]?.id;
    if (customerId === undefined) throw new Error("customer insert failed");
    for (let i = 1; i <= invoiceCount; i++) {
      await db().query(
        "INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, $3, 'draft', 1000, '2026-12-01')",
        [orgId, customerId, `CNT-${i}`],
      );
    }
    return orgId;
  }

  let orgA = 0;
  let orgB = 0;

  beforeAll(async () => {
    orgA = await seedOrg("Count Test Org A", 12);
    orgB = await seedOrg("Count Test Org B", 3);
  });

  afterAll(async () => {
    if (orgIds.length > 0) {
      await db().query("DELETE FROM orgs WHERE id = ANY($1)", [orgIds]);
    }
    await db().end();
  });

  it("returns only each org's own invoices", async () => {
    expect((await listInvoices(orgA)).length).toBe(12);
    expect((await listInvoices(orgB)).length).toBe(3);
  });
});
