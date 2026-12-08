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

function inv(id: number, customerId: number, status: string) {
  return { id, number: `INV-${id}`, customerId, customerName: `C${customerId}`, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

/** Every string in a rendered element tree, so a test can look for text without a DOM. */
function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

/** Find the first element with the given data-testid. */
function byTestId(node: ReactNode, id: string): { props: { children?: ReactNode } } | null {
  if (node === null || node === undefined || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = byTestId(child, id);
      if (found) return found;
    }
    return null;
  }
  const el = node as { props?: { children?: ReactNode; "data-testid"?: string } };
  if (el.props?.["data-testid"] === id) return el as { props: { children?: ReactNode } };
  return byTestId(el.props?.children, id);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7, name: "Alice" });
  listInvoices.mockReset();
  listInvoices.mockResolvedValue([inv(1, 1, "sent"), inv(2, 1, "draft"), inv(3, 2, "paid")]);
});

describe("Dashboard", () => {
  it("shows the distinct customer count right after Drafts, scoped to the org", async () => {
    const tree = await Dashboard();
    expect(listInvoices).toHaveBeenCalledWith(7);
    const all = texts(tree);
    expect(all.slice(all.indexOf("Drafts"), all.indexOf("Drafts") + 4)).toEqual(["Drafts", "1", "Customers", "2"]);
  });

  it("shows the count as plain text", async () => {
    const dd = byTestId(await Dashboard(), "customers");
    expect(dd).not.toBeNull();
    expect(typeof dd?.props.children).toBe("number");
  });
});
