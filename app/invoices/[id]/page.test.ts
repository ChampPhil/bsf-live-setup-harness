import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const getInvoice = vi.fn();

vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("notFound"); } }));
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice }));
vi.mock("../actions", () => ({ sendInvoice: vi.fn(), payInvoice: vi.fn(), disputeInvoice: vi.fn(), clearInvoiceDispute: vi.fn() }));

const { default: InvoicePage } = await import("./page");

const base = {
  id: 3, number: "INV-1003", customerName: "Initech", customerEmail: "a@x.test", status: "sent", amountCents: 9900,
  currency: "usd", dueOn: "2026-11-20", sentAt: null, disputedAt: null as string | null, disputeReason: null as string | null,
};

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

async function render(flags: Record<string, string> = {}): Promise<string> {
  return texts(await InvoicePage({ params: Promise.resolve({ id: "3" }), searchParams: Promise.resolve(flags) })).join("|");
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
  getInvoice.mockReset();
});

describe("InvoicePage disputes", () => {
  it("offers the dispute form on a sent invoice", async () => {
    getInvoice.mockResolvedValue(base);
    const out = await render();
    expect(out).toContain("Mark as disputed");
    expect(out).not.toContain("Clear dispute");
    expect(getInvoice).toHaveBeenCalledWith(7, 3);
  });

  it("shows the label, reason and a clear button when disputed", async () => {
    getInvoice.mockResolvedValue({ ...base, disputedAt: "2026-12-02T00:00:00.000Z", disputeReason: "Not delivered" });
    const out = await render();
    expect(out).toContain("Disputed");
    expect(out).toContain("Not delivered");
    expect(out).toContain("Clear dispute");
    expect(out).not.toContain("Mark as disputed");
  });

  it("hides the form on a paid invoice and shows the error flag", async () => {
    getInvoice.mockResolvedValue({ ...base, status: "paid" });
    const out = await render({ dispute_error: "1" });
    expect(out).not.toContain("Mark as disputed");
    expect(out).toContain("Give a reason of 1 to 200 characters.");
  });
});
