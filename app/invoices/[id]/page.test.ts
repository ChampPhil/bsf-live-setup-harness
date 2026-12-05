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
vi.mock("next/navigation", () => ({ notFound: vi.fn() }));

const { default: InvoicePage } = await import("./page");

function inv(status: string, dispute: { reason: string; byName: string; at: string } | null) {
  return { id: 1, number: "INV-1001", customerName: "Northwind", customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, dispute };
}

/** Every string in a rendered element tree, so a test can look for text without a DOM. */
function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

async function render(invoice: ReturnType<typeof inv>): Promise<string> {
  getInvoice.mockResolvedValue(invoice);
  return texts(await InvoicePage({ params: Promise.resolve({ id: "1" }), searchParams: Promise.resolve({}) })).join("|");
}

beforeEach(() => {
  requireUser.mockResolvedValue({ id: 3, orgId: 7 });
});

describe("InvoicePage disputes", () => {
  it("offers to dispute a sent invoice", async () => {
    const out = await render(inv("sent", null));
    expect(out).toContain("Mark as disputed");
    expect(out).toContain("Pay with card");
  });

  it("shows the dispute and a way to clear it, still sent and payable", async () => {
    const out = await render(inv("sent", { reason: "Overbilled", byName: "Alice Moreno", at: "2026-12-05T10:30:00.000Z" }));
    expect(out).toContain("Disputed by |Alice Moreno| on| |2026-12-05 10:30 UTC|: |Overbilled");
    expect(out).toContain("Clear dispute");
    expect(out).toContain("sent");
    expect(out).toContain("Pay with card");
    expect(out).not.toContain("Mark as disputed");
  });

  it("offers no dispute form on a draft", async () => {
    expect(await render(inv("draft", null))).not.toContain("Mark as disputed");
  });
});
