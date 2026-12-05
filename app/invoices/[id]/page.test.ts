import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

// vitest compiles the page with the classic JSX transform, which needs React in scope.
(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const getInvoice = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice }));
vi.mock("../actions", () => ({ sendInvoice: vi.fn(), payInvoice: vi.fn(), disputeInvoice: vi.fn(), clearInvoiceDispute: vi.fn() }));

const { default: InvoicePage } = await import("./page");

const dispute = { reason: "Overbilled hours", byName: "Alice Moreno", at: "2026-12-05T10:07:00.000Z" };

function inv(status: string, withDispute: boolean) {
  return {
    id: 1, number: "INV-1001", customerName: "Northwind Traders", customerEmail: "a@x.test", status,
    amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, dispute: withDispute ? dispute : null,
  };
}

/** Every string in a rendered element tree, so a test can look for text without a DOM. */
function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

async function render(invoice: unknown): Promise<string> {
  getInvoice.mockResolvedValue(invoice);
  const tree = await InvoicePage({ params: Promise.resolve({ id: "1" }), searchParams: Promise.resolve({}) });
  return texts(tree).join("|");
}

beforeEach(() => {
  requireUser.mockResolvedValue({ id: 3, orgId: 7 });
  getInvoice.mockReset();
});

describe("InvoicePage disputes", () => {
  it("offers to dispute a sent invoice, next to Pay with card", async () => {
    const out = await render(inv("sent", false));
    expect(out).toContain("Mark as disputed");
    expect(out).toContain("Pay with card");
    expect(out).not.toContain("Clear dispute");
  });

  it("shows a dispute, who set it and a way to clear it, and keeps the invoice sent and payable", async () => {
    const out = await render(inv("sent", true));
    expect(out).toContain("Disputed by |Alice Moreno| on| |2026-12-05 10:07 UTC|: |Overbilled hours");
    expect(out).toContain("Clear dispute");
    expect(out).toContain("sent");
    expect(out).toContain("Pay with card");
    expect(out).not.toContain("Mark as disputed");
  });

  it("offers no dispute form on a draft", async () => {
    expect(await render(inv("draft", false))).not.toContain("Mark as disputed");
  });
});
