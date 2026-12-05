import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const getInvoice = vi.fn();
const markSent = vi.fn();
const logEmail = vi.fn();
const sendInvoiceEmail = vi.fn();
const createCheckout = vi.fn();
const redirect = vi.fn((url: string) => {
  throw new Error(`REDIRECT ${url}`);
});

vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/email", () => ({ sendInvoiceEmail }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice, markSent, logEmail }));
vi.mock("@/lib/stripe", () => ({ createCheckout }));

const { sendInvoice, payInvoice } = await import("./actions");

const form = (id: string) => {
  const f = new FormData();
  f.set("id", id);
  return f;
};

beforeEach(() => {
  for (const m of [requireUser, getInvoice, markSent, logEmail, sendInvoiceEmail, createCheckout, redirect]) m.mockClear();
  requireUser.mockResolvedValue({ id: 1, orgId: 7, name: "A", email: "a@x.test" });
});

describe("sendInvoice", () => {
  it("scopes the lookup to the session's org, not the form", async () => {
    getInvoice.mockResolvedValue(null);
    await expect(sendInvoice(form("5"))).rejects.toThrow("invoice not found");
    expect(getInvoice).toHaveBeenCalledWith(7, 5);
    expect(markSent).not.toHaveBeenCalled();
  });

  it("refuses an invoice that is not a draft and sends nothing", async () => {
    getInvoice.mockResolvedValue({ id: 5, number: "INV-5" });
    markSent.mockResolvedValue(false);
    await expect(sendInvoice(form("5"))).rejects.toThrow("not a draft");
    expect(sendInvoiceEmail).not.toHaveBeenCalled();
  });

  it("marks sent, emails, logs, then redirects", async () => {
    getInvoice.mockResolvedValue({ id: 5, number: "INV-5" });
    markSent.mockResolvedValue(true);
    sendInvoiceEmail.mockResolvedValue({ recipient: "c@x.test", subject: "s", transport: "log" });
    await expect(sendInvoice(form("5"))).rejects.toThrow("REDIRECT /invoices/5?sent=1");
    expect(markSent).toHaveBeenCalledWith(7, 5);
    expect(logEmail).toHaveBeenCalledWith(5, "c@x.test", "s", "log");
  });
});

describe("payInvoice", () => {
  it("rejects an invoice outside the org", async () => {
    getInvoice.mockResolvedValue(null);
    await expect(payInvoice(form("9"))).rejects.toThrow("invoice not found");
    expect(getInvoice).toHaveBeenCalledWith(7, 9);
    expect(createCheckout).not.toHaveBeenCalled();
  });

  it("redirects to the checkout url", async () => {
    getInvoice.mockResolvedValue({ id: 9 });
    createCheckout.mockResolvedValue("https://pay.test/c");
    await expect(payInvoice(form("9"))).rejects.toThrow("REDIRECT https://pay.test/c");
  });
});
