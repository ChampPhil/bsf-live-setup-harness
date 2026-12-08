// Runs against a real Postgres when DATABASE_URL is set. Expects `npm run db:reset` to have run first.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db, query } from "./db";
import { countInvoicedCustomers, findUserByEmail } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("countInvoicedCustomers against Postgres", () => {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const orgIds: number[] = [];
  let orgA = 0;
  let orgB = 0;
  let orgEmpty = 0;
  let seededOrg = 0;

  async function newOrg(label: string): Promise<number> {
    const rows = await query<{ id: number }>("INSERT INTO orgs (name) VALUES ($1) RETURNING id", [`${label} ${suffix}`]);
    const id = rows[0]?.id;
    if (id === undefined) throw new Error("org insert failed");
    orgIds.push(id);
    return id;
  }

  async function customerWithInvoice(org: number, name: string, status: string | null, n: string): Promise<void> {
    const rows = await query<{ id: number }>(
      "INSERT INTO customers (org_id, name, email) VALUES ($1, $2, $3) RETURNING id",
      [org, name, `${n}@x.test`],
    );
    const id = rows[0]?.id;
    if (id === undefined) throw new Error("customer insert failed");
    if (status === null) return;
    await query(
      "INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, $3, $4, 1000, '2026-12-01')",
      [org, id, `T-${n}`, status],
    );
  }

  beforeAll(async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    seededOrg = user.orgId;
    orgA = await newOrg("Count A");
    orgB = await newOrg("Count B");
    orgEmpty = await newOrg("Count Empty");
    await customerWithInvoice(orgA, "Draft Only", "draft", "d");
    await customerWithInvoice(orgA, "Void Only", "void", "v");
    await customerWithInvoice(orgA, "No Invoices", null, "n");
    await customerWithInvoice(orgA, "Same Name", "sent", "s1");
    await customerWithInvoice(orgA, "Same Name", "sent", "s2");
    await customerWithInvoice(orgB, "Other Org", "paid", "o");
  });

  afterAll(async () => {
    if (orgIds.length > 0) await query("DELETE FROM orgs WHERE id = ANY($1::int[])", [orgIds]);
    await db().end();
  });

  it("counts distinct customers with an invoice of any status, within one org", async () => {
    expect(await countInvoicedCustomers(orgA)).toBe(4);
    expect(await countInvoicedCustomers(orgB)).toBe(1);
  });

  it("gives 0 for an org with no invoices", async () => {
    expect(await countInvoicedCustomers(orgEmpty)).toBe(0);
  });

  it("is unaffected by other orgs", async () => {
    expect(await countInvoicedCustomers(seededOrg)).toBe(3);
  });
});
