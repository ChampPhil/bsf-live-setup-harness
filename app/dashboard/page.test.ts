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

function inv(id: number, customerId: number, customerName: string, status: string) {
  return { id, number: `INV-${id}`, customerId, customerName, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2099-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

function findByTestId(node: ReactNode, id: string): { props: { children?: ReactNode } } | null {
  if (node === null || node === undefined || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const n of node) {
      const f = findByTestId(n, id);
      if (f) return f;
    }
    return null;
  }
  const el = node as { props?: { children?: ReactNode; "data-testid"?: string } };
  if (el.props?.["data-testid"] === id) return el as { props: { children?: ReactNode } };
  return findByTestId(el.props?.children, id);
}

async function customers(): Promise<string> {
  const dd = findByTestId(await Dashboard(), "customers");
  return texts(dd?.props.children).join("");
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7, name: "Alice" });
  listInvoices.mockReset();
});

describe("Dashboard customers", () => {
  it("shows Customers directly after the Drafts value, scoped to the org", async () => {
    listInvoices.mockResolvedValue([inv(1, 1, "A", "draft")]);
    const all = texts(await Dashboard());
    expect(all.slice(all.indexOf("Drafts"))).toEqual(["Drafts", "1", "Customers", "1", "See all invoices"]);
    expect(listInvoices).toHaveBeenCalledWith(7);
  });

  it("counts a customer with several invoices once", async () => {
    listInvoices.mockResolvedValue([inv(1, 1, "A", "sent"), inv(2, 1, "A", "paid")]);
    expect(await customers()).toBe("1");
  });

  it("counts customers from every status", async () => {
    listInvoices.mockResolvedValue([inv(1, 1, "A", "draft"), inv(2, 2, "B", "sent"), inv(3, 3, "C", "paid"), inv(4, 4, "D", "void")]);
    expect(await customers()).toBe("4");
  });

  it("counts same-named customers with different ids twice", async () => {
    listInvoices.mockResolvedValue([inv(1, 1, "A", "sent"), inv(2, 2, "A", "sent")]);
    expect(await customers()).toBe("2");
  });

  it("renders a plain number with no link", async () => {
    listInvoices.mockResolvedValue([inv(1, 1, "A", "sent")]);
    const dd = findByTestId(await Dashboard(), "customers");
    expect(typeof dd?.props.children).toBe("number");
  });
});
