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
  return { id, number: `INV-${id}`, customerName: "A", customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

interface El {
  type?: unknown;
  props?: { children?: ReactNode; href?: string; [key: string]: unknown };
}

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as El).props?.children);
}

function walk(node: ReactNode, visit: (el: El) => void): void {
  if (node === null || node === undefined || typeof node === "boolean" || typeof node === "string" || typeof node === "number") return;
  if (Array.isArray(node)) {
    node.forEach((n) => walk(n, visit));
    return;
  }
  const el = node as El;
  visit(el);
  walk(el.props?.children, visit);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7, name: "Alice" });
  listInvoices.mockReset();
  countInvoicedCustomers.mockReset();
});

describe("Dashboard customers line", () => {
  it("shows the customer count after Drafts", async () => {
    listInvoices.mockResolvedValue([inv(1, "draft"), inv(2, "sent")]);
    countInvoicedCustomers.mockResolvedValue(2);
    const t = texts(await Dashboard());
    expect(t.indexOf("Customers")).toBeGreaterThan(t.indexOf("Drafts"));
    expect(t[t.indexOf("Customers") + 1]).toBe("2");
    expect(countInvoicedCustomers).toHaveBeenCalledWith(7);
  });

  it("shows 0 when there are no customers", async () => {
    listInvoices.mockResolvedValue([]);
    countInvoicedCustomers.mockResolvedValue(0);
    const t = texts(await Dashboard());
    expect(t[t.indexOf("Customers") + 1]).toBe("0");
  });

  it("renders the count as plain text with no link", async () => {
    listInvoices.mockResolvedValue([]);
    countInvoicedCustomers.mockResolvedValue(3);
    const tree = await Dashboard();
    let dd: El | undefined;
    const hrefs: string[] = [];
    walk(tree, (el) => {
      if (el.props?.["data-testid"] === "customers") dd = el;
      if (typeof el.props?.href === "string") hrefs.push(el.props.href);
    });
    expect(dd?.props?.children).toBe(3);
    expect(hrefs).toEqual(["/invoices"]);
  });
});
