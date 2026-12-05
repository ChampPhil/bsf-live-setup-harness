// Runs against a real Postgres when DATABASE_URL is set. Seeds two throwaway orgs and removes them.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db, query } from "./db";
import { listInvoices } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("listInvoices is scoped to one org", () => {
  let orgA = 0;
  let orgB = 0;

  async function seedOrg(name: string, invoiceCount: number): Promise<number> {
    const [orgRow] = await query<{ id: number }>("INSERT INTO orgs (name) VALUES ($1) RETURNING id", [name]);
    if (!orgRow) throw new Error("org insert failed");
    const org = orgRow;
    const [customerRow] = await query<{ id: number }>(
      "INSERT INTO customers (org_id, name, email) VALUES ($1, $2, $3) RETURNING id",
      [org.id, `${name} Customer`, "c@count.test"],
    );
    if (!customerRow) throw new Error("customer insert failed");
    const customer = customerRow;
    for (let n = 1; n <= invoiceCount; n++) {
      await query(
        "INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, $3, 'draft', 1000, '2026-12-01')",
        [org.id, customer.id, `CNT-${n}`],
      );
    }
    return org.id;
  }

  beforeAll(async () => {
    orgA = await seedOrg("Count Test Org A", 12);
    orgB = await seedOrg("Count Test Org B", 3);
  });

  afterAll(async () => {
    await query("DELETE FROM orgs WHERE id = ANY($1::int[])", [[orgA, orgB].filter((id) => id !== 0)]);
    await db().end();
  });

  it("returns only each org's own invoices", async () => {
    expect((await listInvoices(orgA)).length).toBe(12);
    expect((await listInvoices(orgB)).length).toBe(3);
  });
});
