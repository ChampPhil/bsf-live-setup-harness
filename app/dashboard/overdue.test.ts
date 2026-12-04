import { describe, expect, it } from "vitest";
import type { Invoice, InvoiceStatus } from "@/lib/invoices";
import { overdueSummary } from "./overdue";

function inv(id: number, status: InvoiceStatus, dueOn: string): Invoice {
  return {
    id,
    number: `INV-${id}`,
    customerName: "Customer",
    customerEmail: "c@example.test",
    status,
    amountCents: 1000,
    currency: "USD",
    dueOn,
    sentAt: null,
  };
}

describe("overdueSummary", () => {
  const today = "2026-12-04";

  it("is quiet for an empty list", () => {
    expect(overdueSummary([], today)).toEqual({ count: 0, tone: "quiet" });
  });

  it("is quiet when nothing qualifies", () => {
    const list = [
      inv(1, "paid", "2026-11-01"),
      inv(2, "draft", "2026-11-01"),
      inv(3, "void", "2026-11-01"),
      inv(4, "sent", "2026-12-20"),
    ];
    expect(overdueSummary(list, today)).toEqual({ count: 0, tone: "quiet" });
  });

  it("counts only past-due sent invoices and alerts", () => {
    const list = [inv(1, "sent", "2026-12-01"), inv(2, "sent", "2026-11-20"), inv(3, "paid", "2026-11-01")];
    expect(overdueSummary(list, today)).toEqual({ count: 2, tone: "alert" });
  });

  it("does not count an invoice due today", () => {
    expect(overdueSummary([inv(1, "sent", today)], today)).toEqual({ count: 0, tone: "quiet" });
  });
});
