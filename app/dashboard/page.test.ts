import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

// vitest compiles the page with the classic JSX transform, which needs React in scope.
(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const listInvoices = vi.fn();
const countInvoicedCustomers = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices, countInvoicedCustomers }));
vi.mock("@/components/SignOutButton", () => ({ SignOutButton: () => null }));

const { default: Dashboard } = await import("./page");

function inv(id: number, status: string) {
  return { id, number: `INV-${id}`, customerName: "N", customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2099-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

type El = { type?: unknown; props?: { children?: ReactNode; [k: string]: unknown } };
function find(node: ReactNode, pred: (el: El) => boolean): El | null {
  if (node === null || node === undefined || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const c of node) {
      const f = find(c, pred);
      if (f) return f;
    }
    return null;
  }
  const el = node as El;
  if (pred(el)) return el;
  return find(el.props?.children, pred);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7, name: "Alice" });
  listInvoices.mockResolvedValue([inv(1, "sent"), inv(2, "draft"), inv(3, "paid")]);
  countInvoicedCustomers.mockReset();
});

describe("Dashboard", () => {
  it("shows the customer count right after Drafts", async () => {
    countInvoicedCustomers.mockResolvedValue(4);
    const tree = await Dashboard();
    const all = texts(tree);
    const i = all.indexOf("Drafts");
    expect(all.slice(i, i + 4)).toEqual(["Drafts", "1", "Customers", "4"]);
    expect(countInvoicedCustomers).toHaveBeenCalledTimes(1);
    expect(countInvoicedCustomers).toHaveBeenCalledWith(7);
    const dd = find(tree, (el) => el.props?.["data-testid"] === "customers");
    expect(dd?.props?.children).toBe(4);
  });

  it("shows zero customers", async () => {
    countInvoicedCustomers.mockResolvedValue(0);
    const all = texts(await Dashboard());
    const i = all.indexOf("Customers");
    expect(all.slice(i, i + 2)).toEqual(["Customers", "0"]);
  });
});
