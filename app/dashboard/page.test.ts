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

function inv(id: number, customerName: string, status: string) {
  return { id, number: `INV-${id}`, customerName, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2099-12-01", sentAt: null, disputedAt: null, disputeReason: null };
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
});

describe("Dashboard", () => {
  it("shows the number of different customers right after Drafts", async () => {
    listInvoices.mockResolvedValue([
      inv(1, "Northwind Traders", "sent"),
      inv(2, "Globex Corporation", "draft"),
      inv(3, "Northwind Traders", "draft"),
      inv(4, "Initech", "void"),
    ]);
    const all = texts(await Dashboard());
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(all.slice(all.indexOf("Drafts"))).toEqual(["Drafts", "2", "Customers", "3", "See all invoices"]);
  });

  it("shows 0 customers when there are no invoices", async () => {
    listInvoices.mockResolvedValue([]);
    const all = texts(await Dashboard());
    expect(all.slice(all.indexOf("Customers"), all.indexOf("Customers") + 2)).toEqual(["Customers", "0"]);
  });
});
