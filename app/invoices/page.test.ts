import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.stubGlobal("React", React);

const requireUser = vi.fn();
const listInvoices = vi.fn();
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

const { default: InvoicesPage } = await import("./page");

describe("InvoicesPage", () => {
  it("shows a truncated customer name after the number", async () => {
    requireUser.mockResolvedValue({ orgId: 7 });
    listInvoices.mockResolvedValue([
      { id: 1, number: "INV-1001", customerName: "Northwind Traders", customerEmail: "a@n.test", status: "sent", amountCents: 125000, currency: "usd", dueOn: "2026-12-01", sentAt: null },
    ]);
    const html = renderToStaticMarkup(await InvoicesPage());
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(html).toContain("<th>Number</th><th>Customer</th>");
    expect(html).toMatch(/<span title="Northwind Traders" style="[^"]*white-space:nowrap[^"]*"/);
    expect(html).toContain("overflow:hidden");
    expect(html).toContain("text-overflow:ellipsis");
  });
});
