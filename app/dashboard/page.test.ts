import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));
vi.mock("@/components/SignOutButton", () => ({ SignOutButton: () => null }));

const { default: Dashboard } = await import("./page");

function inv(id: number, customerName: string, status: string) {
  return { id, number: `INV-${id}`, customerName, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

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
    inv(1, "Northwind", "sent"),
    inv(2, "Northwind", "draft"),
    inv(3, "Globex", "void"),
    inv(4, "Initech", "paid"),
  ]);
});

describe("Dashboard", () => {
  it("scopes the list to the user's org", async () => {
    await Dashboard();
    expect(listInvoices).toHaveBeenCalledWith(7);
  });
  it("shows Customers right after Drafts with the distinct count", async () => {
    const all = texts(await Dashboard());
    const i = all.indexOf("Drafts");
    expect(all.slice(i, i + 4)).toEqual(["Drafts", "1", "Customers", "3"]);
  });
});
