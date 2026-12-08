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
  listInvoices.mockResolvedValue([]);
  countInvoicedCustomers.mockReset();
  countInvoicedCustomers.mockResolvedValue(4);
});

describe("Dashboard", () => {
  it("shows the customer count right after Drafts", async () => {
    const all = texts(await Dashboard());
    expect(countInvoicedCustomers).toHaveBeenCalledWith(7);
    const drafts = all.indexOf("Drafts");
    expect(drafts).toBeGreaterThanOrEqual(0);
    expect(all[drafts + 2]).toBe("Customers");
    expect(all[drafts + 3]).toBe("4");
  });
});
