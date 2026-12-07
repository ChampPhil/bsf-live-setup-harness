import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const setDispute = vi.fn();
const clearDispute = vi.fn();
const redirect = vi.fn((url: string) => {
  throw new Error(`redirect:${url}`);
});

vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn() }));
vi.mock("@/lib/invoice-repo", () => ({ setDispute, clearDispute, getInvoice: vi.fn(), logEmail: vi.fn(), markSent: vi.fn() }));

const { disputeInvoice, clearInvoiceDispute } = await import("./actions");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
  setDispute.mockReset();
  clearDispute.mockReset();
  redirect.mockClear();
});

describe("dispute actions", () => {
  it("records a trimmed reason for the session's org and redirects back", async () => {
    setDispute.mockResolvedValue(true);
    await expect(disputeInvoice(form({ id: "3", reason: " Not delivered ", org_id: "99" }))).rejects.toThrow("redirect:/invoices/3");
    expect(setDispute).toHaveBeenCalledWith(7, 3, "Not delivered");
  });

  it("redirects with an error for a blank reason and records nothing", async () => {
    await expect(disputeInvoice(form({ id: "3", reason: "   " }))).rejects.toThrow("redirect:/invoices/3?dispute_error=1");
    expect(setDispute).not.toHaveBeenCalled();
  });

  it("throws when the invoice cannot be disputed", async () => {
    setDispute.mockResolvedValue(false);
    await expect(disputeInvoice(form({ id: "3", reason: "x" }))).rejects.toThrow("cannot be disputed");
  });

  it("clears the dispute for the session's org, and throws when there is none", async () => {
    clearDispute.mockResolvedValue(true);
    await expect(clearInvoiceDispute(form({ id: "3" }))).rejects.toThrow("redirect:/invoices/3");
    expect(clearDispute).toHaveBeenCalledWith(7, 3);
    clearDispute.mockResolvedValue(false);
    await expect(clearInvoiceDispute(form({ id: "3" }))).rejects.toThrow("not disputed");
  });
});
