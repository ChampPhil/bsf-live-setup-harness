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

function inv(id: number, status: string, amountCents: number) {
  return { id, number: `INV-${id}`, customerName: "Globex", customerEmail: "a@x.test", status, amountCents, currency: "usd", dueOn: "2099-12-01", sentAt: null, disputedAt: null, disputeReason: null };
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
  listInvoices.mockResolvedValue([inv(1, "paid", 48000), inv(2, "paid", 2000), inv(3, "sent", 1000), inv(4, "draft", 500)]);
});

describe("Dashboard", () => {
  it("shows how many invoices are paid and their total", async () => {
    const all = texts(await Dashboard());
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(all).toContain("Paid invoices");
    expect(all).toContain("2");
    expect(all).toContain("$500.00");
  });
});
