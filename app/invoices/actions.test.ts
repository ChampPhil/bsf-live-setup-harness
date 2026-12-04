import { beforeEach, describe, expect, it, vi } from "vitest";

const setInvoiceNote = vi.fn();
const redirect = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser: async () => ({ id: 1, orgId: 7, name: "A", email: "a@x.test" }) }));
vi.mock("@/lib/invoice-repo", () => ({
  setInvoiceNote: (...a: unknown[]) => setInvoiceNote(...a),
  getInvoice: vi.fn(),
  logEmail: vi.fn(),
  markSent: vi.fn(),
}));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: (...a: unknown[]) => redirect(...a) }));

import { saveInvoiceNote } from "./actions";

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

describe("saveInvoiceNote", () => {
  beforeEach(() => {
    setInvoiceNote.mockReset().mockResolvedValue(true);
    redirect.mockReset();
  });

  it("trims, saves and redirects", async () => {
    await saveInvoiceNote(form({ id: "3", note: "  Repeat client " }));
    expect(setInvoiceNote).toHaveBeenCalledWith(7, 3, "Repeat client");
    expect(redirect).toHaveBeenCalledWith("/invoices/3?noted=1");
  });

  it("uses the session org, not a form field", async () => {
    await saveInvoiceNote(form({ id: "3", note: "x", org_id: "99" }));
    expect(setInvoiceNote).toHaveBeenCalledWith(7, 3, "x");
  });

  it("rejects a missing note", async () => {
    await expect(saveInvoiceNote(form({ id: "3" }))).rejects.toThrow("note is missing");
  });

  it("rejects a note over 500 characters", async () => {
    await expect(saveInvoiceNote(form({ id: "3", note: "a".repeat(501) }))).rejects.toThrow();
    expect(setInvoiceNote).not.toHaveBeenCalled();
  });

  it("throws when the invoice is not found", async () => {
    setInvoiceNote.mockResolvedValue(false);
    await expect(saveInvoiceNote(form({ id: "3", note: "x" }))).rejects.toThrow("invoice not found");
    expect(redirect).not.toHaveBeenCalled();
  });
});
