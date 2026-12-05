import { afterEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { Invoice } from "@/lib/invoices";

vi.mock("@/lib/auth", () => ({ requireUser: async () => ({ orgId: 1, name: "Alice" }) }));
const listInvoices = vi.fn<() => Promise<Invoice[]>>();
vi.mock("@/lib/invoice-repo", () => ({ listInvoices: () => listInvoices() }));

import InvoicesPage from "./page";

function invoice(over: Partial<Invoice>): Invoice {
  return {
    id: 1,
    number: "INV-1",
    customerName: "Northwind Traders",
    customerEmail: "ap@northwind.test",
    status: "sent",
    amountCents: 1000,
    currency: "usd",
    dueOn: "2026-12-01",
    sentAt: null,
    ...over,
  };
}

describe("InvoicesPage days late", () => {
  // vitest compiles JSX with the classic runtime, which expects a global React.
  vi.stubGlobal("React", React);
  afterEach(() => vi.useRealTimers());

  it("shows the label only for overdue invoices", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-05T10:00:00Z"));
    listInvoices.mockResolvedValue([
      invoice({ id: 1, dueOn: "2026-11-20" }),
      invoice({ id: 2, status: "paid", dueOn: "2026-11-20" }),
    ]);
    const html = JSON.stringify(await InvoicesPage());
    expect(html).toContain("15 days late");
    expect(html.match(/days-late/g)).toHaveLength(1);
  });
});
