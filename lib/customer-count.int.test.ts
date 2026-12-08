// Runs against a real Postgres when DATABASE_URL is set. Expects `npm run db:reset` to have run first.
import { afterAll, describe, expect, it } from "vitest";
import { db, query } from "./db";
import { countInvoicedCustomers, findUserByEmail, listInvoices } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("countInvoicedCustomers against Postgres", () => {
  afterAll(async () => {
    await db().end();
  });

  it("matches the distinct customers listed for the seeded org", async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    const invoices = await listInvoices(user.orgId);
    const pairs = new Set(invoices.map((inv) => `${inv.customerName}|${inv.customerEmail}`));
    expect(await countInvoicedCustomers(user.orgId)).toBe(pairs.size);
  });

  it("counts void-only customers, skips invoice-less ones and other orgs", async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    const before = await countInvoicedCustomers(user.orgId);
    let orgId: number | null = null;
    try {
      const [voidCust] = await query<{ id: number }>("INSERT INTO customers (org_id, name, email) VALUES ($1, 'Void Co', 'v@x.test') RETURNING id", [user.orgId]);
      await query("INSERT INTO customers (org_id, name, email) VALUES ($1, 'Idle Co', 'i@x.test')", [user.orgId]);
      await query("INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, 'INV-CNT-1', 'void', 100, '2026-12-01')", [user.orgId, voidCust?.id]);
      const [org] = await query<{ id: number }>("INSERT INTO orgs (name) VALUES ('Count Test Org') RETURNING id");
      orgId = org?.id ?? null;
      if (orgId === null) throw new Error("org not created");
      expect(await countInvoicedCustomers(orgId)).toBe(0);
      const [other] = await query<{ id: number }>("INSERT INTO customers (org_id, name, email) VALUES ($1, 'Other Co', 'o@x.test') RETURNING id", [orgId]);
      await query("INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, 'INV-CNT-2', 'sent', 100, '2026-12-01')", [orgId, other?.id]);
      expect(await countInvoicedCustomers(user.orgId)).toBe(before + 1);
      expect(await countInvoicedCustomers(orgId)).toBe(1);
    } finally {
      await query("DELETE FROM invoices WHERE number IN ('INV-CNT-1', 'INV-CNT-2')");
      await query("DELETE FROM customers WHERE email IN ('v@x.test', 'i@x.test', 'o@x.test')");
      if (orgId !== null) await query("DELETE FROM orgs WHERE id = $1", [orgId]);
    }
    expect(await countInvoicedCustomers(user.orgId)).toBe(before);
  });
});
