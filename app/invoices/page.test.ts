import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.stubGlobal("React", React);

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

const { default: InvoicesPage } = await import("./page");

beforeEach(() => {
  requireUser.mockReset();
  listInvoices.mockReset();
});

describe("InvoicesPage customer column", () => {
  it("shows the customer name after the number, truncated with an ellipsis", async () => {
    requireUser.mockResolvedValue({ id: 1, orgId: 7, name: "Alice", email: "alice@acme.test" });
    listInvoices.mockResolvedValue([
      { id: 1, number: "INV-1001", customerName: "Northwind Traders", customerEmail: "a@n.test", status: "sent", amountCents: 125000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null },
    ]);
    const html = renderToStaticMarkup(await InvoicesPage({ searchParams: Promise.resolve({}) }));
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(html).toContain("<th>Number</th><th>Customer</th>");
    expect(html).toMatch(/INV-1001<\/a><\/td><td><span[^>]*>Northwind Traders<\/span>/);
    const span = html.match(/<span[^>]*>Northwind Traders<\/span>/)?.[0] ?? "";
    expect(span).toContain("white-space:nowrap");
    expect(span).toContain("overflow:hidden");
    expect(span).toContain("text-overflow:ellipsis");
    expect(span).toContain('title="Northwind Traders"');
  });
});
