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
  return { id, number: `INV-${id}`, customerId, customerName: "N", customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2099-12-01", sentAt: null, disputedAt: null, disputeReason: null };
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
  listInvoices.mockResolvedValue([inv(1, 1, "sent"), inv(2, 1, "draft"), inv(3, 2, "draft")]);
});

describe("Dashboard", () => {
  it("shows the number of different customers after Drafts", async () => {
    const all = texts(await Dashboard());
    expect(listInvoices).toHaveBeenCalledWith(7);
    const labels = all.slice(all.indexOf("Outstanding"));
    expect(labels.indexOf("Customers")).toBeGreaterThan(labels.indexOf("Drafts"));
    expect(all[all.indexOf("Customers") + 1]).toBe("2");
  });
});
