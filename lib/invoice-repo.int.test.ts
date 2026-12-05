// Runs against a real Postgres when DATABASE_URL is set (CI starts one).
// Expects `npm run db:reset` to have run first.
import { afterAll, describe, expect, it } from "vitest";
import { db } from "./db";
import { findUserByEmail, clearDispute, getInvoice, listInvoices, markDisputed, markSent } from "./invoice-repo";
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
    const invoices = await listInvoices(user.orgId);
    const sent = invoices.find((inv) => inv.number === "INV-1003");
    const draft = invoices.find((inv) => inv.number === "INV-1004");
    if (!sent || !draft) throw new Error("seeded invoices missing");
    expect(await markDisputed(user.orgId + 1000, sent.id, "No")).toBe(false);
    expect(await markDisputed(user.orgId, draft.id, "No")).toBe(false);
    expect(await markDisputed(user.orgId, sent.id, "Work not delivered")).toBe(true);
    expect(await markDisputed(user.orgId, sent.id, "Again")).toBe(false);
    const flagged = await getInvoice(user.orgId, sent.id);
    expect(flagged?.disputeReason).toBe("Work not delivered");
    expect(flagged?.status).toBe("sent");
    expect(await clearDispute(user.orgId + 1000, sent.id)).toBe(false);
    expect(await clearDispute(user.orgId, sent.id)).toBe(true);
    expect((await getInvoice(user.orgId, sent.id))?.disputeReason).toBeNull();
  });
});
