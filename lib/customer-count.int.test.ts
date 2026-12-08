// Runs against a real Postgres when DATABASE_URL is set. Expects `npm run db:reset` to have run first.
import { afterAll, describe, expect, it } from "vitest";
import { db, query } from "./db";
import { countInvoicedCustomers, listInvoices } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);
const NAME_ONE = "Customer Count Test";
const NAME_TWO = "Customer Count Test Other";
const NAMES = [NAME_ONE, NAME_TWO];

async function cleanup(): Promise<void> {
  await query("DELETE FROM orgs WHERE name = ANY($1)", [NAMES]);
}

function firstId(rows: { id: number }[]): number {
  const row = rows[0];
  if (row === undefined) throw new Error("insert returned no row");
  return row.id;
}

async function addOrg(name: string): Promise<number> {
  return firstId(await query<{ id: number }>("INSERT INTO orgs (name) VALUES ($1) RETURNING id", [name]));
}

async function addCustomer(orgId: number, name: string): Promise<number> {
  const email = `${name.toLowerCase().replace(/\W+/g, "")}@x.test`;
  return firstId(await query<{ id: number }>("INSERT INTO customers (org_id, name, email) VALUES ($1, $2, $3) RETURNING id", [orgId, name, email]));
}

let seq = 0;
async function addInvoice(orgId: number, customerId: number, status: string): Promise<void> {
  seq += 1;
  await query("INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, $3, $4, 1000, '2026-12-01')", [
    orgId,
    customerId,
    `CC-${Date.now()}-${seq}`,
    status,
  ]);
}

describe.skipIf(!hasDb)("countInvoicedCustomers against Postgres", () => {
  afterAll(async () => {
    await cleanup();
    await db().end();
  });

  it("counts distinct invoiced customers of one org only", async () => {
    await cleanup();
    const org1 = await addOrg(NAME_ONE);
    const org2 = await addOrg(NAME_TWO);
    const a = await addCustomer(org1, "A");
    const b = await addCustomer(org1, "B");
    await addCustomer(org1, "C");
    const d = await addCustomer(org1, "D");
    const e1 = await addCustomer(org1, "Same Name");
    const e2 = await addCustomer(org1, "Same Name");
    await addInvoice(org1, a, "draft");
    await addInvoice(org1, b, "void");
    for (const status of ["draft", "sent", "paid", "void"]) await addInvoice(org1, d, status);
    await addInvoice(org1, e1, "sent");
    await addInvoice(org1, e2, "sent");
    const other = await addCustomer(org2, "Other");
    await addInvoice(org2, other, "sent");

    expect(await countInvoicedCustomers(org1)).toBe(5);
    const listed = await listInvoices(org1);
    expect(listed).toHaveLength(8);
    const ids = await query<{ customer_id: number }>("SELECT customer_id FROM invoices WHERE org_id = $1", [org1]);
    expect(new Set(ids.map((r) => r.customer_id)).size).toBe(5);
    expect(await countInvoicedCustomers(org2)).toBe(1);
  });
});
