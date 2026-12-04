import { describe, expect, it } from "vitest";
import type { Invoice, InvoiceStatus } from "@/lib/invoices";
import { numberColor, overdueSummary, tileStyle } from "./overdue";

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
  it("is quiet for an empty list", () => {
    expect(overdueSummary([], "2026-12-04")).toEqual({ count: 0, tone: "quiet" });
  });

  it("ignores paid, draft, void and not-yet-due invoices", () => {
    const list = [
      inv(1, "paid", "2026-11-01"),
      inv(2, "draft", "2026-11-01"),
      inv(3, "void", "2026-11-01"),
      inv(4, "sent", "2026-12-10"),
    ];
    expect(overdueSummary(list, "2026-12-04")).toEqual({ count: 0, tone: "quiet" });
  });

  it("counts only past-due sent invoices and raises an alert", () => {
    const list = [inv(1, "sent", "2026-12-01"), inv(2, "sent", "2026-11-20"), inv(3, "paid", "2026-11-01")];
    expect(overdueSummary(list, "2026-12-04")).toEqual({ count: 2, tone: "alert" });
  });

  it("does not count an invoice due today", () => {
    expect(overdueSummary([inv(1, "sent", "2026-12-04")], "2026-12-04")).toEqual({ count: 0, tone: "quiet" });
  });
});

describe("tile styling", () => {
  it("is red on a light red box for an alert", () => {
    expect(tileStyle("alert")).toMatchObject({ border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c" });
    expect(numberColor("alert")).toBe("#b91c1c");
  });

  it("is dark grey on a grey box when quiet", () => {
    expect(tileStyle("quiet")).toMatchObject({ border: "1px solid #ddd", background: "#f5f5f5", color: "#111" });
    expect(numberColor("quiet")).toBe("#111");
  });
});
