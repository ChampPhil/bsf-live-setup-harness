// Runs against a real Postgres when DATABASE_URL is set. Expects `npm run db:reset` to have run first.
import { afterAll, describe, expect, it } from "vitest";
import { db } from "./db";
import { findUserByEmail, listInvoices } from "./invoice-repo";

describe.skipIf(!process.env.DATABASE_URL)("invoice list sorting against Postgres", () => {
  afterAll(async () => {
    await db().end();
  });

  async function orgId(): Promise<number> {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    return user.orgId;
  }

  it("defaults to newest number first", async () => {
    const numbers = (await listInvoices(await orgId())).map((i) => i.number);
    expect(numbers).toEqual([...numbers].sort().reverse());
  });

  it("sorts soonest due first", async () => {
    const list = await listInvoices(await orgId(), "due_asc");
    const dates = list.map((i) => i.dueOn);
    expect(dates).toEqual([...dates].sort());
    expect(list[0]?.number).toBe("INV-1005");
    expect(list[list.length - 1]?.number).toBe("INV-1006");
  });

  it("sorts latest due first", async () => {
    const list = await listInvoices(await orgId(), "due_desc");
    const dates = list.map((i) => i.dueOn);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(list[0]?.number).toBe("INV-1006");
    expect(list[list.length - 1]?.number).toBe("INV-1005");
  });
});
