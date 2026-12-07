// Runs against a real Postgres when DATABASE_URL is set. Expects `npm run db:reset` first.
import { afterAll, describe, expect, it } from "vitest";
import { db } from "./db";
import { findUserByEmail, getInvoice, getInvoiceNote, listInvoices, setInvoiceNote } from "./invoice-repo";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("invoice internal note against Postgres", () => {
  afterAll(async () => {
    await db().end();
  });

  it("saves, overwrites and scopes the note by org, and keeps it off Invoice", async () => {
    const user = await findUserByEmail("alice@acme.test");
    if (!user) throw new Error("seeded user missing");
    const inv = (await listInvoices(user.orgId)).find((i) => i.number === "INV-1001");
    if (!inv) throw new Error("seeded INV-1001 missing");
    const other = user.orgId + 1000;
    expect(await getInvoiceNote(user.orgId, inv.id)).toBe("");
    expect(await setInvoiceNote(user.orgId, inv.id, "first")).toBe(true);
    expect(await getInvoiceNote(user.orgId, inv.id)).toBe("first");
    expect(await setInvoiceNote(user.orgId, inv.id, "second")).toBe(true);
    expect(await getInvoiceNote(user.orgId, inv.id)).toBe("second");
    expect(await setInvoiceNote(other, inv.id, "x")).toBe(false);
    expect(await getInvoiceNote(other, inv.id)).toBeNull();
    expect(await getInvoiceNote(user.orgId, inv.id)).toBe("second");
    const loaded = await getInvoice(user.orgId, inv.id);
    expect(loaded).not.toBeNull();
    expect(Object.keys(loaded ?? {})).not.toContain("note");
    expect(Object.keys(loaded ?? {})).not.toContain("internalNote");
    expect(await setInvoiceNote(user.orgId, inv.id, "")).toBe(true);
  });
});
