import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const getInvoice = vi.fn();
const markSent = vi.fn();
const logEmail = vi.fn();
const markDisputed = vi.fn();
const clearDispute = vi.fn();
const sendInvoiceEmail = vi.fn();
const createCheckout = vi.fn();
const redirect = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice, markSent, logEmail, markDisputed, clearDispute }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail }));
vi.mock("@/lib/stripe", () => ({ createCheckout }));
vi.mock("next/navigation", () => ({ redirect }));

const { disputeInvoice, clearInvoiceDispute, sendInvoice, payInvoice } = await import("./actions");

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

beforeEach(() => {
  vi.clearAllMocks();
  requireUser.mockResolvedValue({ id: 3, orgId: 7 });
  markDisputed.mockResolvedValue(true);
  clearDispute.mockResolvedValue(true);
});

describe("dispute actions", () => {
  it("disputes with org and user from the session, then redirects", async () => {
    await disputeInvoice(form({ id: "5", reason: " Overbilled " }));
    expect(markDisputed).toHaveBeenCalledWith(7, 5, 3, "Overbilled");
    expect(redirect).toHaveBeenCalledWith("/invoices/5");
  });

  it("rejects a missing reason without touching the repo", async () => {
    await expect(disputeInvoice(form({ id: "5", reason: " " }))).rejects.toThrow();
    expect(markDisputed).not.toHaveBeenCalled();
  });

  it("throws when the invoice cannot be disputed", async () => {
    markDisputed.mockResolvedValue(false);
    await expect(disputeInvoice(form({ id: "5", reason: "x" }))).rejects.toThrow("cannot be disputed");
  });

  it("clears a dispute and redirects", async () => {
    await clearInvoiceDispute(form({ id: "5" }));
    expect(clearDispute).toHaveBeenCalledWith(7, 5);
    expect(redirect).toHaveBeenCalledWith("/invoices/5");
  });

  it("throws when there is no dispute to clear", async () => {
    clearDispute.mockResolvedValue(false);
    await expect(clearInvoiceDispute(form({ id: "5" }))).rejects.toThrow("not disputed");
  });
});

describe("send and pay actions", () => {
  it("sends a draft, logs the email and redirects", async () => {
    getInvoice.mockResolvedValue({ number: "INV-1" });
    markSent.mockResolvedValue(true);
    sendInvoiceEmail.mockResolvedValue({ recipient: "a@x.test", subject: "s", transport: "stub" });
    await sendInvoice(form({ id: "5" }));
    expect(logEmail).toHaveBeenCalledWith(5, "a@x.test", "s", "stub");
    expect(redirect).toHaveBeenCalledWith("/invoices/5?sent=1");
  });

  it("refuses to send a non-draft or unknown invoice", async () => {
    getInvoice.mockResolvedValue(null);
    await expect(sendInvoice(form({ id: "5" }))).rejects.toThrow("not found");
    getInvoice.mockResolvedValue({ number: "INV-1" });
    markSent.mockResolvedValue(false);
    await expect(sendInvoice(form({ id: "5" }))).rejects.toThrow("not a draft");
  });

  it("sends the payer to checkout", async () => {
    getInvoice.mockResolvedValue({ number: "INV-1" });
    createCheckout.mockResolvedValue("https://pay.test/x");
    await payInvoice(form({ id: "5" }));
    expect(redirect).toHaveBeenCalledWith("https://pay.test/x");
    getInvoice.mockResolvedValue(null);
    await expect(payInvoice(form({ id: "5" }))).rejects.toThrow("not found");
  });
});
