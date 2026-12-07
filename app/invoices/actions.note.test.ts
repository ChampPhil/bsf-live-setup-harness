import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({ requireUser: vi.fn(() => Promise.resolve({ id: 1, orgId: 7, name: "A", email: "a@x.test" })) }));
vi.mock("@/lib/invoice-repo", () => ({
  setInvoiceNote: vi.fn(),
  getInvoice: vi.fn(),
  logEmail: vi.fn(),
  markSent: vi.fn(),
  setDispute: vi.fn(),
  clearDispute: vi.fn(),
}));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { redirect } from "next/navigation";
import { setInvoiceNote } from "@/lib/invoice-repo";
import { saveInvoiceNote } from "./actions";

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

describe("saveInvoiceNote", () => {
  beforeEach(() => vi.clearAllMocks());

  it("trims the note, uses the session org and redirects", async () => {
    vi.mocked(setInvoiceNote).mockResolvedValue(true);
    await saveInvoiceNote(form({ id: "3", note: "  Repeat client  ", org_id: "99" }));
    expect(setInvoiceNote).toHaveBeenCalledWith(7, 3, "Repeat client");
    expect(redirect).toHaveBeenCalledWith("/invoices/3?noted=1");
  });

  it("rejects a missing note", async () => {
    await expect(saveInvoiceNote(form({ id: "3" }))).rejects.toThrow("note is missing");
    expect(setInvoiceNote).not.toHaveBeenCalled();
  });

  it("rejects a note over 500 characters", async () => {
    await expect(saveInvoiceNote(form({ id: "3", note: "a".repeat(501) }))).rejects.toThrow("longer than 500");
    expect(setInvoiceNote).not.toHaveBeenCalled();
  });

  it("throws when the invoice is not found", async () => {
    vi.mocked(setInvoiceNote).mockResolvedValue(false);
    await expect(saveInvoiceNote(form({ id: "3", note: "x" }))).rejects.toThrow("invoice not found");
    expect(redirect).not.toHaveBeenCalled();
  });
});
