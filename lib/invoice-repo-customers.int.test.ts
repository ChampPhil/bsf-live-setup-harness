// Runs against a real Postgres when DATABASE_URL is set. Creates and removes its own orgs.
import { afterAll, describe, expect, it } from "vitest";
import { db, query } from "./db";
import { countInvoicedCustomers } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

async function id(sql: string, params: unknown[]): Promise<number> {
  const rows = await query<{ id: number }>(sql, params);
  const row = rows[0];
  if (!row) throw new Error("insert returned no row");
  return row.id;
}

const orgIds: number[] = [];

async function newOrg(name: string): Promise<number> {
  const orgId = await id("INSERT INTO orgs (name) VALUES ($1) RETURNING id", [name]);
  orgIds.push(orgId);
  return orgId;
}

function newCustomer(orgId: number, name: string): Promise<number> {
  return id("INSERT INTO customers (org_id, name, email) VALUES ($1, $2, 'c@x.test') RETURNING id", [orgId, name]);
}

function newInvoice(orgId: number, customerId: number, number: string, status: string): Promise<number> {
  return id(
    "INSERT INTO invoices (org_id, customer_id, number, status, amount_cents, due_on) VALUES ($1, $2, $3, $4, 1000, '2026-12-01') RETURNING id",
    [orgId, customerId, number, status],
  );
}

describe.skipIf(!hasDb)("countInvoicedCustomers against Postgres", () => {
  afterAll(async () => {
    for (const orgId of orgIds) await query("DELETE FROM orgs WHERE id = $1", [orgId]);
    await db().end();
  });

  it("counts customers by record with any status, per org, and tracks changes", async () => {
    const a = await newOrg("Count test A");
    const b = await newOrg("Count test B");
    const alpha = await newCustomer(a, "Alpha");
    const beta = await newCustomer(a, "Beta");
    const twin1 = await newCustomer(a, "Twin");
    const twin2 = await newCustomer(a, "Twin");
    const idle = await newCustomer(a, "Idle");
    await newInvoice(a, alpha, "A-1", "draft");
    await newInvoice(a, alpha, "A-2", "sent");
    await newInvoice(a, beta, "A-3", "paid");
    await newInvoice(a, twin1, "A-4", "void");
    await newInvoice(a, twin2, "A-5", "void");
    expect(await countInvoicedCustomers(a)).toBe(4);

    const other = await newCustomer(b, "Other");
    await newInvoice(b, other, "B-1", "sent");
    expect(await countInvoicedCustomers(a)).toBe(4);
    expect(await countInvoicedCustomers(b)).toBe(1);
    expect(await countInvoicedCustomers(-1)).toBe(0);

    const extra = await newInvoice(a, idle, "A-6", "draft");
    expect(await countInvoicedCustomers(a)).toBe(5);
    await query("DELETE FROM invoices WHERE id = $1", [extra]);
    expect(await countInvoicedCustomers(a)).toBe(4);
  });
});
