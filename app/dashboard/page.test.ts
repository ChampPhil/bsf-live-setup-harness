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
  listInvoices.mockResolvedValue([]);
  countInvoicedCustomers.mockReset();
});

describe("Dashboard", () => {
  it("shows the customer count right after Drafts", async () => {
    countInvoicedCustomers.mockResolvedValue(4);
    const all = texts(await Dashboard());
    expect(countInvoicedCustomers).toHaveBeenCalledWith(7);
    const i = all.indexOf("Drafts");
    expect(all.slice(i, i + 4)).toEqual(["Drafts", "0", "Customers", "4"]);
  });

  it("shows 0 when there are no customers", async () => {
    countInvoicedCustomers.mockResolvedValue(0);
    const all = texts(await Dashboard());
    expect(all[all.indexOf("Customers") + 1]).toBe("0");
  });
});
