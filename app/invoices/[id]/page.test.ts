import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const getInvoice = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice }));
vi.mock("../actions", () => ({ sendInvoice: vi.fn(), payInvoice: vi.fn() }));
vi.mock("next/navigation", () => ({ notFound: vi.fn() }));

const { default: InvoicePage } = await import("./page");
const { CopyLinkButton } = await import("./CopyLinkButton");

function hasType(node: ReactNode, type: unknown): boolean {
  if (node === null || node === undefined || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some((n) => hasType(n, type));
  const el = node as { type?: unknown; props?: { children?: ReactNode } };
  return el.type === type || hasType(el.props?.children, type);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
  getInvoice.mockResolvedValue({
    id: 3, number: "INV-1004", customerName: "N", customerEmail: "a@x.test", status: "draft",
    amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null,
  });
});

describe("InvoicePage", () => {
  it("includes the copy link button, scoped to the user's org", async () => {
    const tree = await InvoicePage({ params: Promise.resolve({ id: "3" }), searchParams: Promise.resolve({}) });
    expect(hasType(tree, CopyLinkButton)).toBe(true);
    expect(getInvoice).toHaveBeenCalledWith(7, 3);
  });
});
