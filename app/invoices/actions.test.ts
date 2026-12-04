import { beforeEach, describe, expect, it, vi } from "vitest";

const { setInvoiceNote, redirect } = vi.hoisted(() => ({ setInvoiceNote: vi.fn(), redirect: vi.fn() }));

vi.mock("@/lib/auth", () => ({
  requireUser: vi.fn(() => Promise.resolve({ id: 1, orgId: 7, name: "A", email: "a@x.test" })),
}));
vi.mock("@/lib/invoice-repo", () => ({ setInvoiceNote, getInvoice: vi.fn(), logEmail: vi.fn(), markSent: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect }));

import { saveInvoiceNote } from "./actions";

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

describe("saveInvoiceNote", () => {
  beforeEach(() => {
    setInvoiceNote.mockReset();
    redirect.mockReset();
  });

  it("trims, saves and redirects", async () => {
    setInvoiceNote.mockResolvedValue(true);
    await saveInvoiceNote(form({ id: "3", note: "  Repeat client " }));
    expect(setInvoiceNote).toHaveBeenCalledWith(7, 3, "Repeat client");
    expect(redirect).toHaveBeenCalledWith("/invoices/3?noted=1");
  });

  it("uses the session org, not the form", async () => {
    setInvoiceNote.mockResolvedValue(true);
    await saveInvoiceNote(form({ id: "3", note: "x", org_id: "99" }));
    expect(setInvoiceNote).toHaveBeenCalledWith(7, 3, "x");
  });

  it("rejects a missing or overlong note", async () => {
    await expect(saveInvoiceNote(form({ id: "3", note: "a".repeat(501) }))).rejects.toThrow("longer");
    await expect(saveInvoiceNote(form({ id: "3" }))).rejects.toThrow("missing");
    expect(setInvoiceNote).not.toHaveBeenCalled();
  });

  it("throws when the invoice is not found", async () => {
    setInvoiceNote.mockResolvedValue(false);
    await expect(saveInvoiceNote(form({ id: "3", note: "x" }))).rejects.toThrow("invoice not found");
    expect(redirect).not.toHaveBeenCalled();
  });
});
