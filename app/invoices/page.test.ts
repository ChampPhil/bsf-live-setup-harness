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
  return { id, number, customerName, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

/** Every string in a rendered element tree, so a test can look for text without a DOM. */
function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

/** The title of every element whose only child is "Paid". */
function findBadges(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean" || typeof node === "string" || typeof node === "number") return [];
  if (Array.isArray(node)) return node.flatMap(findBadges);
  const props = (node as { props?: { children?: ReactNode; title?: string } }).props;
  const own = props?.children === "Paid" && props.title !== undefined ? [props.title] : [];
  return [...own, ...findBadges(props?.children)];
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

  it("labels a disputed invoice without showing its reason", async () => {
    listInvoices.mockResolvedValue([
      { ...inv(1, "INV-1001", "Northwind Traders", "sent"), disputedAt: "2026-12-05T10:00:00.000Z", disputeReason: "Not delivered" },
      inv(2, "INV-1002", "Globex Corporation", "paid"),
    ]);
    const all = texts(await InvoicesPage({ searchParams: Promise.resolve({}) })).join("");
    expect(all.match(/Disputed/g)).toHaveLength(1);
    expect(all).not.toContain("Not delivered");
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

  it("badges a paid invoice with its paid date and no other row", async () => {
    listInvoices.mockResolvedValue([
      inv(1, "INV-1001", "Northwind Traders", "sent"),
      { ...inv(2, "INV-1002", "Globex Corporation", "paid"), paidOn: "2026-11-28" },
      inv(3, "INV-1004", "Northwind Traders", "draft"),
    ]);
    const badges = findBadges(await InvoicesPage({ searchParams: Promise.resolve({}) }));
    expect(badges).toEqual(["Paid on 2026-11-28"]);
  });

  it("titles the badge just Paid when there is no payment", async () => {
    listInvoices.mockResolvedValue([{ ...inv(2, "INV-1002", "Globex Corporation", "paid"), paidOn: null }]);
    const badges = findBadges(await InvoicesPage({ searchParams: Promise.resolve({}) }));
    expect(badges).toEqual(["Paid"]);
  });
});
