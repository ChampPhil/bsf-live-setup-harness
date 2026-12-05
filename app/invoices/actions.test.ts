import { beforeEach, describe, expect, it, vi } from "vitest";

const repo = vi.hoisted(() => ({
  getInvoice: vi.fn(),
  markDisputed: vi.fn(),
  clearDispute: vi.fn(),
  markSent: vi.fn(),
  logEmail: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ requireUser: () => Promise.resolve({ orgId: 7 }) }));
vi.mock("@/lib/invoice-repo", () => repo);
vi.mock("@/lib/email", () => ({ sendInvoiceEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({ createCheckout: vi.fn(() => Promise.resolve("https://pay.test")) }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

import { clearInvoiceDispute, disputeInvoice, payInvoice } from "./actions";

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

const sent = { id: 3, number: "INV-1003", status: "sent", disputeReason: null };

beforeEach(() => vi.clearAllMocks());

describe("dispute actions", () => {
  it("redirects with an error and writes nothing for a blank reason", async () => {
    await expect(disputeInvoice(form({ id: "3", reason: "   " }))).rejects.toThrow("REDIRECT /invoices/3?disputeError=1");
    expect(repo.markDisputed).not.toHaveBeenCalled();
  });

  it("flags the invoice in the session's org", async () => {
    repo.getInvoice.mockResolvedValue(sent);
    repo.markDisputed.mockResolvedValue(true);
    await expect(disputeInvoice(form({ id: "3", reason: " late " }))).rejects.toThrow("REDIRECT /invoices/3");
    expect(repo.markDisputed).toHaveBeenCalledWith(7, 3, "late");
  });

  it("throws when the invoice cannot be disputed or is missing", async () => {
    repo.getInvoice.mockResolvedValue(sent);
    repo.markDisputed.mockResolvedValue(false);
    await expect(disputeInvoice(form({ id: "3", reason: "x" }))).rejects.toThrow("invoice INV-1003 cannot be disputed");
    repo.getInvoice.mockResolvedValue(null);
    await expect(disputeInvoice(form({ id: "3", reason: "x" }))).rejects.toThrow("invoice not found");
  });

  it("clears a dispute in the session's org", async () => {
    await expect(clearInvoiceDispute(form({ id: "3" }))).rejects.toThrow("REDIRECT /invoices/3");
    expect(repo.clearDispute).toHaveBeenCalledWith(7, 3);
  });

  it("refuses to pay a disputed invoice", async () => {
    repo.getInvoice.mockResolvedValue({ ...sent, disputeReason: "x" });
    await expect(payInvoice(form({ id: "3" }))).rejects.toThrow("invoice INV-1003 cannot be paid");
    repo.getInvoice.mockResolvedValue(sent);
    await expect(payInvoice(form({ id: "3" }))).rejects.toThrow("REDIRECT https://pay.test");
  });
});
