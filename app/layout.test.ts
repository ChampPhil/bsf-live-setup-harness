import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

// vitest compiles the layout with the classic JSX transform, which needs React in scope.
(globalThis as { React?: typeof React }).React = React;

const currentUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ currentUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

const { default: RootLayout } = await import("./layout");

function inv(id: number, status: string, dueOn: string) {
  return { id, number: `INV-${id}`, customerName: "A", customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn, sentAt: null, disputedAt: null, disputeReason: null };
}

/** Every element in a rendered tree with the given data-testid. */
function byTestId(node: ReactNode, id: string): { props: Record<string, unknown> }[] {
  if (node === null || node === undefined || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap((n) => byTestId(n, id));
  const el = node as { props?: Record<string, unknown> };
  const own = el.props?.["data-testid"] === id ? [el as { props: Record<string, unknown> }] : [];
  return [...own, ...byTestId(el.props?.children as ReactNode, id)];
}

beforeEach(() => {
  currentUser.mockReset();
  listInvoices.mockReset();
});

describe("RootLayout overdue badge", () => {
  it("shows the count for the signed-in organisation", async () => {
    currentUser.mockResolvedValue({ orgId: 7 });
    listInvoices.mockResolvedValue([inv(1, "sent", "2000-01-01"), inv(2, "sent", "2000-01-02"), inv(3, "paid", "2000-01-01")]);
    const badge = byTestId(await RootLayout({ children: null }), "overdue-badge");
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(badge).toHaveLength(1);
    expect(badge.map((b) => [b.props["aria-label"], b.props.children])).toEqual([["2 overdue invoices", 2]]);
  });

  it("hides the badge when nothing is overdue", async () => {
    currentUser.mockResolvedValue({ orgId: 7 });
    listInvoices.mockResolvedValue([inv(1, "paid", "2000-01-01")]);
    expect(byTestId(await RootLayout({ children: null }), "overdue-badge")).toHaveLength(0);
  });

  it("hides the badge and reads no invoices when signed out", async () => {
    currentUser.mockResolvedValue(null);
    expect(byTestId(await RootLayout({ children: null }), "overdue-badge")).toHaveLength(0);
    expect(listInvoices).not.toHaveBeenCalled();
  });
});
