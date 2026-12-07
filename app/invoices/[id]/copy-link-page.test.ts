import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn().mockResolvedValue({ orgId: 7 });
const getInvoice = vi.fn().mockResolvedValue({
  id: 3, number: "INV-1003", customerName: "Initech", customerEmail: "a@x.test", status: "sent",
  amountCents: 9900, currency: "usd", dueOn: "2026-11-20", sentAt: null, disputedAt: null, disputeReason: null,
});

vi.mock("next/navigation", () => ({ notFound: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice }));
vi.mock("../actions", () => ({ payInvoice: vi.fn(), sendInvoice: vi.fn(), disputeInvoice: vi.fn(), clearInvoiceDispute: vi.fn() }));

const { default: InvoicePage } = await import("./page");
const { CopyLinkButton } = await import("./CopyLinkButton");

function hasType(node: ReactNode, type: unknown): boolean {
  if (node === null || node === undefined || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some((n) => hasType(n, type));
  const el = node as { type?: unknown; props?: { children?: ReactNode } };
  return el.type === type || hasType(el.props?.children, type);
}

describe("InvoicePage copy link", () => {
  it("includes the CopyLinkButton and scopes the lookup to the org", async () => {
    const tree = await InvoicePage({ params: Promise.resolve({ id: "3" }), searchParams: Promise.resolve({}) });
    expect(hasType(tree, CopyLinkButton)).toBe(true);
    expect(getInvoice).toHaveBeenCalledWith(7, 3);
  });
});
