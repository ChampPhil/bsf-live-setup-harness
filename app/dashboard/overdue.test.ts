import { describe, expect, it } from "vitest";
import type { Invoice, InvoiceStatus } from "@/lib/invoices";
import { overdueSummary } from "./overdue";

function inv(status: InvoiceStatus, dueOn: string, id = 1): Invoice {
  return {
    id,
    number: `INV-${id}`,
    customerName: "C",
    customerEmail: "c@example.test",
    status,
    amountCents: 100,
    currency: "USD",
    dueOn,
    sentAt: null,
  };
}

describe("overdueSummary", () => {
  it("is quiet for an empty list", () => {
    expect(overdueSummary([], "2026-12-04")).toEqual({ count: 0, tone: "quiet" });
  });

  it("is quiet when nothing is a sent invoice past due", () => {
    const list = [
      inv("paid", "2026-11-01", 1),
      inv("draft", "2026-11-01", 2),
      inv("void", "2026-11-01", 3),
      inv("sent", "2026-12-31", 4),
    ];
    expect(overdueSummary(list, "2026-12-04")).toEqual({ count: 0, tone: "quiet" });
  });

  it("counts only sent invoices due before today", () => {
    const list = [inv("sent", "2026-12-01", 1), inv("sent", "2026-11-20", 2), inv("paid", "2026-11-01", 3)];
    expect(overdueSummary(list, "2026-12-04")).toEqual({ count: 2, tone: "alert" });
  });

  it("does not count an invoice due exactly today", () => {
    expect(overdueSummary([inv("sent", "2026-12-04")], "2026-12-04")).toEqual({ count: 0, tone: "quiet" });
  });
});
