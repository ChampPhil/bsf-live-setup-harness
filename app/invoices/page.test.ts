import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

// tsconfig has jsx: preserve, so vitest compiles .tsx with the classic runtime.
vi.stubGlobal("React", React);
const { default: InvoicesPage } = await import("./page");

function makeInvoices(n: number) {
  return Array.from({ length: n }, (_, i) => ({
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

beforeEach(() => {
  requireUser.mockReset();
  listInvoices.mockReset();
  requireUser.mockResolvedValue({ orgId: 7 });
});

describe("InvoicesPage heading", () => {
  it("shows the count of the signed-in org's invoices", async () => {
    listInvoices.mockResolvedValue(makeInvoices(12));
    const html = renderToStaticMarkup(await InvoicesPage());
    expect(html).toContain("<h1>Invoices (12)</h1>");
    expect(listInvoices).toHaveBeenCalledWith(7);
  });

  it("shows zero when there are no invoices", async () => {
    listInvoices.mockResolvedValue([]);
    const html = renderToStaticMarkup(await InvoicesPage());
    expect(html).toContain("<h1>Invoices (0)</h1>");
  });
});
