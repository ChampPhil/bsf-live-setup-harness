import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

// vitest compiles the page with the classic JSX transform, which needs React in scope.
(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));
vi.mock("@/components/SignOutButton", () => ({ SignOutButton: () => null }));

const { default: Dashboard } = await import("./page");

function inv(id: number, status: string, amountCents: number, dueOn: string, disputedAt: string | null = null) {
  return { id, number: `INV-${id}`, customerName: "C", customerEmail: "a@x.test", status, amountCents, currency: "usd", dueOn, sentAt: null, disputedAt, disputeReason: null };
}

/** Every string in a rendered element tree, so a test can look for text without a DOM. */
function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7, name: "Alice" });
  listInvoices.mockReset();
  listInvoices.mockResolvedValue([
    inv(1, "sent", 10000, "2000-01-01"),
    inv(2, "sent", 2500, "2999-01-01"),
    inv(3, "sent", 900, "2000-01-01", "2026-12-05T10:00:00.000Z"),
    inv(4, "paid", 7000, "2000-01-01"),
    inv(5, "draft", 1234, "2000-01-01"),
  ]);
});

describe("Dashboard", () => {
  it("scopes the query to the signed-in org and greets the user", async () => {
    const all = texts(await Dashboard()).join("|");
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(all).toContain("Welcome back, Alice");
  });

  it("shows outstanding money in cents-exact form, excluding paid and draft", async () => {
    const all = texts(await Dashboard()).join("|");
    // 10000 + 2500 + 900 sent cents = $134.00
    expect(all).toContain("$134.00");
  });

  it("counts overdue invoices, skipping disputed, paid and not-yet-due", async () => {
    const out = await Dashboard();
    const all = texts(out);
    // Only invoice 1 is overdue; the label order is Outstanding, amount, Overdue invoices, count, Drafts, count.
    expect(all[all.indexOf("Overdue invoices") + 1]).toBe("1");
    expect(all[all.indexOf("Drafts") + 1]).toBe("1");
  });
});
