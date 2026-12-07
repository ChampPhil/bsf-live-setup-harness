import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

// vitest compiles the page with the classic JSX transform, which needs React in scope.
(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

const { default: InvoicesPage } = await import("./page");

function inv(id: number, number: string, customerName: string, status: string) {
  return { id, number, customerName, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null as string | null, disputeReason: null as string | null };
}

/** Every string in a rendered element tree, so a test can look for text without a DOM. */
function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
  listInvoices.mockReset();
  listInvoices.mockResolvedValue([
    inv(1, "INV-1001", "Northwind Traders", "sent"),
    inv(2, "INV-1002", "Globex Corporation", "paid"),
    inv(3, "INV-1004", "Northwind Traders", "draft"),
  ]);
});

describe("InvoicesPage", () => {
  it("lists only matching invoices but keeps the export count unfiltered", async () => {
    const all = texts(await InvoicesPage({ searchParams: Promise.resolve({ q: "north" }) }));
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(all).toContain("INV-1001");
    expect(all).toContain("INV-1004");
    expect(all).not.toContain("INV-1002");
    expect(all.join("")).toContain("Export 2 invoices as CSV");
  });

  it("lists everything without a term", async () => {
    const all = texts(await InvoicesPage({ searchParams: Promise.resolve({}) }));
    expect(all).toContain("INV-1002");
  });

  it("says so, with a way back, when nothing matches", async () => {
    const all = texts(await InvoicesPage({ searchParams: Promise.resolve({ q: "zzz" }) })).join("");
    expect(all).toContain('No invoices match "zzz".');
    expect(all).toContain("Clear search");
    expect(all).not.toContain("INV-1001");
  });

  it("labels a disputed row without showing its reason", async () => {
    listInvoices.mockResolvedValue([
      { ...inv(1, "INV-1001", "Northwind Traders", "sent"), disputedAt: "2026-12-02T00:00:00.000Z", disputeReason: "Not delivered" },
      inv(2, "INV-1002", "Globex Corporation", "paid"),
    ]);
    const all = texts(await InvoicesPage({ searchParams: Promise.resolve({}) }));
    expect(all.filter((t) => t.includes("Disputed"))).toHaveLength(1);
    expect(all.join("")).not.toContain("Not delivered");
  });
});
