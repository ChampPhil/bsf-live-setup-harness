// Runs against a real Postgres when DATABASE_URL is set (CI starts one).
// Expects `npm run db:reset` to have run first.
import { afterAll, describe, expect, it } from "vitest";
import { db } from "./db";
import { findUserByEmail, clearDispute, getInvoice, listInvoices, markSent, setDispute } from "./invoice-repo";
import { customerCount } from "./invoices";
import { verifyPassword } from "./password";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("invoice repository against Postgres", () => {
  afterAll(async () => {
    await db().end();
  });

  it("finds the seeded user and checks the demo password", async () => {
    const user = await findUserByEmail("Alice@Acme.test");
    expect(user?.name).toBe("Alice Moreno");
    expect(verifyPassword("ledgerly-demo-pass", user?.passwordHash ?? "")).toBe(true);
  });

  it("counts the seeded org's customers and no other org's", async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    const invoices = await listInvoices(user.orgId);
    expect(invoices.every((inv) => typeof inv.customerId === "number")).toBe(true);
    expect(customerCount(invoices)).toBe(3);
    expect(customerCount(await listInvoices(user.orgId + 1000))).toBe(0);
  });

  it("lists the seeded invoices and sends a draft exactly once", async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    const invoices = await listInvoices(user.orgId);
    expect(invoices.map((inv) => inv.number)).toContain("INV-1006");
    const draft = invoices.find((inv) => inv.number === "INV-1006");
    if (!draft) throw new Error("seeded draft missing");
    expect(await markSent(user.orgId, draft.id)).toBe(true);
    expect(await markSent(user.orgId, draft.id)).toBe(false);
    expect((await getInvoice(user.orgId, draft.id))?.status).toBe("sent");
  });

  it("disputes a sent invoice once, scoped by org, and clears it", async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    const find = async (number: string) => {
      const inv = (await listInvoices(user.orgId)).find((i) => i.number === number);
      if (!inv) throw new Error(`seeded ${number} missing`);
      return inv;
    };
    const sent = await find("INV-1003");
    const draft = await find("INV-1004");
    expect(await setDispute(user.orgId + 1000, sent.id, "x")).toBe(false);
    expect(await setDispute(user.orgId, draft.id, "x")).toBe(false);
    expect(await setDispute(user.orgId, sent.id, "Not delivered")).toBe(true);
    expect(await setDispute(user.orgId, sent.id, "Overwrite")).toBe(false);
    const flagged = await getInvoice(user.orgId, sent.id);
    expect(flagged?.disputeReason).toBe("Not delivered");
    expect(flagged?.disputedAt).not.toBeNull();
    expect(await clearDispute(user.orgId + 1000, sent.id)).toBe(false);
    expect(await clearDispute(user.orgId, sent.id)).toBe(true);
    const cleared = await getInvoice(user.orgId, sent.id);
    expect(cleared?.disputedAt).toBeNull();
    expect(cleared?.disputeReason).toBeNull();
    expect(await clearDispute(user.orgId, sent.id)).toBe(false);
  });
});
