import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const getInvoice = vi.fn();
const notFound = vi.fn(() => {
  throw new Error("notFound");
});

vi.mock("next/navigation", () => ({ notFound }));
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice }));
vi.mock("../actions", () => ({ payInvoice: vi.fn(), sendInvoice: vi.fn(), disputeInvoice: vi.fn(), clearInvoiceDispute: vi.fn() }));

const { default: InvoicePage } = await import("./page");

const base = {
  id: 3, number: "INV-1003", customerName: "Initech", customerEmail: "a@x.test", status: "sent",
  amountCents: 9900, currency: "usd", dueOn: "2026-11-20", sentAt: null, disputedAt: null, disputeReason: null,
};

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

async function render(over: object, search: object = {}): Promise<string> {
  getInvoice.mockResolvedValue({ ...base, ...over });
  return texts(await InvoicePage({ params: Promise.resolve({ id: "3" }), searchParams: Promise.resolve(search) })).join("|");
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
});

describe("InvoicePage disputes", () => {
  it("offers the dispute form on a sent, unflagged invoice", async () => {
    const out = await render({});
    expect(out).toContain("Mark as disputed");
    expect(out).not.toContain("Clear dispute");
  });

  it("shows the label, reason and clear form once disputed", async () => {
    const out = await render({ disputedAt: "2026-12-05T10:00:00.000Z", disputeReason: "Not delivered" });
    expect(out).toContain("Disputed");
    expect(out).toContain("Not delivered");
    expect(out).toContain("Clear dispute");
    expect(out).not.toContain("Mark as disputed");
  });

  it("hides the form for a draft and shows the error flag", async () => {
    const out = await render({ status: "draft" }, { dispute_error: "1" });
    expect(out).not.toContain("Mark as disputed");
    expect(out).toContain("Give a reason of 1 to 200 characters.");
  });

  it("is not found for a missing invoice", async () => {
    getInvoice.mockResolvedValue(null);
    await expect(InvoicePage({ params: Promise.resolve({ id: "9" }), searchParams: Promise.resolve({}) })).rejects.toThrow("notFound");
  });
});

describe("InvoicePage copy number", () => {
  it("wraps the number in a span and renders the copy button", async () => {
    getInvoice.mockResolvedValue({ ...base, number: "INV-1001" });
    const tree = await InvoicePage({ params: Promise.resolve({ id: "3" }), searchParams: Promise.resolve({}) });
    expect(getInvoice).toHaveBeenCalledWith(7, 3);
    const found: { type: unknown; props: Record<string, unknown> }[] = [];
    const walk = (n: ReactNode): void => {
      if (Array.isArray(n)) return n.forEach(walk);
      if (n === null || typeof n !== "object") return;
      const el = n as { type: unknown; props: { children?: ReactNode } & Record<string, unknown> };
      found.push(el);
      walk(el.props.children);
    };
    walk(tree);
    expect(found.some((e) => e.type === "span" && e.props.id === "invoice-number" && e.props.children === "INV-1001")).toBe(true);
    expect(found.some((e) => typeof e.type === "function" && e.props.number === "INV-1001")).toBe(true);
    expect(texts(tree).join("")).toContain("Invoice INV-1001");
  });
});
