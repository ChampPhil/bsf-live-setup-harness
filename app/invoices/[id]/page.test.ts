import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const getInvoice = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ getInvoice }));
vi.mock("../actions", () => ({ payInvoice: vi.fn(), sendInvoice: vi.fn() }));

const { default: InvoicePage } = await import("./page");
const { CopyNumberButton } = await import("./CopyNumberButton");

type El = { type?: unknown; props?: { id?: string; number?: string; children?: ReactNode } };

function walk(node: ReactNode, out: El[] = []): El[] {
  if (node === null || node === undefined || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((n) => walk(n, out)); return out; }
  out.push(node as El);
  walk((node as El).props?.children, out);
  return out;
}
function text(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  return text((node as El).props?.children);
}

beforeEach(() => {
  requireUser.mockResolvedValue({ orgId: 7 });
  getInvoice.mockResolvedValue({ id: 1, number: "INV-1001", customerName: "N", customerEmail: "a@x.test", status: "paid", amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null });
});

describe("InvoicePage", () => {
  it("shows the number in a span and a copy button", async () => {
    const tree = await InvoicePage({ params: Promise.resolve({ id: "1" }), searchParams: Promise.resolve({}) });
    expect(getInvoice).toHaveBeenCalledWith(7, 1);
    const els = walk(tree as ReactNode);
    const h1 = els.find((e) => e.type === "h1");
    expect(text(h1?.props?.children)).toBe("Invoice INV-1001");
    const span = els.find((e) => e.props?.id === "invoice-number");
    expect(text(span?.props?.children)).toBe("INV-1001");
    const btn = els.find((e) => e.type === CopyNumberButton);
    expect(btn?.props?.number).toBe("INV-1001");
  });
});
