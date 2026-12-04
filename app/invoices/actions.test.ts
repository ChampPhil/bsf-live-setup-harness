import { beforeEach, describe, expect, it, vi } from "vitest";

const setInvoiceNote = vi.fn();
const redirect = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser: async () => ({ id: 1, orgId: 7, name: "A", email: "a@x.test" }) }));
vi.mock("@/lib/invoice-repo", () => ({ setInvoiceNote, getInvoice: vi.fn(), logEmail: vi.fn(), markSent: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect }));

const { saveInvoiceNote } = await import("./actions");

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

  it("trims the note, uses the session org and redirects", async () => {
    setInvoiceNote.mockResolvedValue(true);
    await saveInvoiceNote(form({ id: "3", note: "  Repeat client  ", org_id: "99" }));
    expect(setInvoiceNote).toHaveBeenCalledWith(7, 3, "Repeat client");
    expect(redirect).toHaveBeenCalledWith("/invoices/3?noted=1");
  });

  it("rejects a note over 500 characters", async () => {
    await expect(saveInvoiceNote(form({ id: "3", note: "x".repeat(501) }))).rejects.toThrow("longer than 500");
    expect(setInvoiceNote).not.toHaveBeenCalled();
  });

  it("rejects a missing note", async () => {
    await expect(saveInvoiceNote(form({ id: "3" }))).rejects.toThrow("note is missing");
  });

  it("throws when the invoice is not found", async () => {
    setInvoiceNote.mockResolvedValue(false);
    await expect(saveInvoiceNote(form({ id: "3", note: "a" }))).rejects.toThrow("invoice not found");
    expect(redirect).not.toHaveBeenCalled();
  });
});
