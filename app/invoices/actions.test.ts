import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const setDispute = vi.fn();
const clearDispute = vi.fn();
const redirect = vi.fn((url: string): never => {
  throw new Error(`redirect:${url}`);
});

vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn() }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice: vi.fn(), logEmail: vi.fn(), markSent: vi.fn(), setDispute, clearDispute }));

const { disputeInvoice, clearInvoiceDispute } = await import("./actions");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
  setDispute.mockReset();
  clearDispute.mockReset();
});

describe("dispute actions", () => {
  it("flags the invoice in the user's org with the trimmed reason", async () => {
    setDispute.mockResolvedValue(true);
    await expect(disputeInvoice(form({ id: "3", reason: " Not delivered " }))).rejects.toThrow("redirect:/invoices/3");
    expect(setDispute).toHaveBeenCalledWith(7, 3, "Not delivered");
  });

  it("redirects with an error and records nothing for a blank reason", async () => {
    await expect(disputeInvoice(form({ id: "3", reason: "   " }))).rejects.toThrow("redirect:/invoices/3?dispute_error=1");
    expect(setDispute).not.toHaveBeenCalled();
  });

  it("throws when the invoice cannot be disputed", async () => {
    setDispute.mockResolvedValue(false);
    await expect(disputeInvoice(form({ id: "3", reason: "x" }))).rejects.toThrow("cannot be disputed");
  });

  it("clears the flag, and throws when there was none", async () => {
    clearDispute.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    await expect(clearInvoiceDispute(form({ id: "3" }))).rejects.toThrow("redirect:/invoices/3");
    expect(clearDispute).toHaveBeenCalledWith(7, 3);
    await expect(clearInvoiceDispute(form({ id: "3" }))).rejects.toThrow("not disputed");
  });
});
