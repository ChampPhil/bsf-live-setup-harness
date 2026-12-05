import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

// tsconfig has jsx: preserve, so vitest compiles with the classic runtime.
vi.stubGlobal("React", React);
const { default: InvoicesPage } = await import("./page");

function invoices(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    number: `INV-${1000 + i}`,
    customerName: "Northwind",
    customerEmail: "a@n.test",
    status: "draft",
    amountCents: 1000,
    currency: "usd",
    dueOn: "2026-12-01",
    sentAt: null,
  }));
}

async function render(): Promise<string> {
  return renderToStaticMarkup(await InvoicesPage({ searchParams: Promise.resolve({}) }));
}

beforeEach(() => {
  requireUser.mockReset();
  listInvoices.mockReset();
  requireUser.mockResolvedValue({ orgId: 7 });
});

describe("Invoices page heading", () => {
  it("shows how many invoices the signed-in org has", async () => {
    listInvoices.mockResolvedValue(invoices(12));
    expect(await render()).toContain("<h1>Invoices (12)</h1>");
    expect(listInvoices).toHaveBeenCalledWith(7);
  });

  it("shows zero when there are none", async () => {
    listInvoices.mockResolvedValue([]);
    expect(await render()).toContain("<h1>Invoices (0)</h1>");
  });
});
