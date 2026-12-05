import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const getInvoice = vi.fn();
const markDisputed = vi.fn();
const clearDispute = vi.fn();
const createCheckout = vi.fn();
const redirect = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice, markDisputed, clearDispute, markSent: vi.fn(), logEmail: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout }));
vi.mock("next/navigation", () => ({ redirect }));

const { disputeInvoice, clearInvoiceDispute, payInvoice } = await import("./actions");

const sent = {
  id: 5, number: "INV-1003", customerName: "N", customerEmail: "a@n.test", status: "sent",
  amountCents: 9900, currency: "usd", dueOn: "2026-11-20", sentAt: null, disputeReason: null,
};

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => {
  for (const fn of [requireUser, getInvoice, markDisputed, clearDispute, createCheckout, redirect]) fn.mockReset();
  requireUser.mockResolvedValue({ orgId: 7 });
  getInvoice.mockResolvedValue(sent);
});

describe("disputeInvoice", () => {
  it("uses the session org and the trimmed reason, then redirects", async () => {
    markDisputed.mockResolvedValue(true);
    await disputeInvoice(form({ id: "5", org_id: "99", reason: "  Wrong amount " }));
    expect(markDisputed).toHaveBeenCalledWith(7, 5, "Wrong amount");
    expect(redirect).toHaveBeenCalledWith("/invoices/5");
  });

  it("throws for an empty reason, a missing invoice, or a refused update", async () => {
    await expect(disputeInvoice(form({ id: "5", reason: "  " }))).rejects.toThrow("reason");
    expect(markDisputed).not.toHaveBeenCalled();
    getInvoice.mockResolvedValueOnce(null);
    await expect(disputeInvoice(form({ id: "5", reason: "x" }))).rejects.toThrow("invoice not found");
    markDisputed.mockResolvedValue(false);
    await expect(disputeInvoice(form({ id: "5", reason: "x" }))).rejects.toThrow("INV-1003 cannot be disputed");
  });
});

describe("clearInvoiceDispute", () => {
  it("clears with the session org and redirects", async () => {
    clearDispute.mockResolvedValue(true);
    await clearInvoiceDispute(form({ id: "5" }));
    expect(clearDispute).toHaveBeenCalledWith(7, 5);
    expect(redirect).toHaveBeenCalledWith("/invoices/5");
  });

  it("throws when the invoice is missing or not disputed", async () => {
    getInvoice.mockResolvedValueOnce(null);
    await expect(clearInvoiceDispute(form({ id: "5" }))).rejects.toThrow("invoice not found");
    clearDispute.mockResolvedValue(false);
    await expect(clearInvoiceDispute(form({ id: "5" }))).rejects.toThrow("INV-1003 is not disputed");
  });
});

describe("payInvoice", () => {
  it("refuses a disputed invoice without starting checkout", async () => {
    getInvoice.mockResolvedValue({ ...sent, disputeReason: "Wrong amount" });
    await expect(payInvoice(form({ id: "5" }))).rejects.toThrow("cannot be paid");
    expect(createCheckout).not.toHaveBeenCalled();
  });

  it("starts checkout for a payable invoice", async () => {
    createCheckout.mockResolvedValue("https://pay.test/x");
    await payInvoice(form({ id: "5" }));
    expect(redirect).toHaveBeenCalledWith("https://pay.test/x");
  });
});
