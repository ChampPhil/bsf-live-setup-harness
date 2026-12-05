import { describe, expect, it } from "vitest";
import { canDispute, canPay, canSend, exportable, isDisputed, isOverdue, parseDisputeReason, outstandingCents, toCsv, type Invoice } from "./invoices";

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
    sentAt: "2026-11-10T15:00:00.000Z",
    disputeReason: null,
    ...over,
  };
}

const all = [
  invoice({ id: 1, number: "INV-1001", status: "sent", amountCents: 125000 }),
  invoice({ id: 2, number: "INV-1002", status: "paid", amountCents: 48000 }),
  invoice({ id: 3, number: "INV-1004", status: "draft", amountCents: 32000, sentAt: null }),
  invoice({ id: 4, number: "INV-1005", status: "void", amountCents: 15000 }),
];

describe("invoices", () => {
  it("exports only what a customer received", () => {
    expect(exportable(all).map((inv) => inv.number)).toEqual(["INV-1001", "INV-1002"]);
  });

  it("counts only unpaid sent invoices as outstanding", () => {
    expect(outstandingCents(all)).toBe(125000);
  });

  it("calls a sent invoice overdue after its due date, never a paid one", () => {
    expect(isOverdue(invoice({ dueOn: "2026-11-01" }), "2026-11-28")).toBe(true);
    expect(isOverdue(invoice({ dueOn: "2026-12-01" }), "2026-11-28")).toBe(false);
    expect(isOverdue(invoice({ status: "paid", dueOn: "2026-11-01" }), "2026-11-28")).toBe(false);
  });

  it("only sends drafts and only takes payment for sent invoices", () => {
    expect(canSend(invoice({ status: "draft" }))).toBe(true);
    expect(canSend(invoice({ status: "sent" }))).toBe(false);
    expect(canPay(invoice({ status: "sent" }))).toBe(true);
    expect(canPay(invoice({ status: "void" }))).toBe(false);
  });

  it("writes a header and one row per exported invoice, quoting commas", () => {
    const csv = toCsv([...all, invoice({ id: 9, number: "INV-1009", customerName: "Globex, Inc.", amountCents: 9900 })]);
    const lines = csv.trim().split("\n");
    expect(lines[0]).toBe("number,customer,status,amount,currency,due_on");
    expect(lines).toHaveLength(4);
    expect(lines[3]).toBe('INV-1009,"Globex, Inc.",sent,99.00,usd,2026-12-01');
    expect(csv).not.toContain("INV-1004");
  });

  it("lets only an undisputed sent invoice be disputed", () => {
    expect(canDispute(invoice({}))).toBe(true);
    for (const status of ["draft", "paid", "void"] as const) expect(canDispute(invoice({ status }))).toBe(false);
    const flagged = invoice({ disputeReason: "not delivered" });
    expect(isDisputed(flagged)).toBe(true);
    expect(isDisputed(invoice({}))).toBe(false);
    expect(canDispute(flagged)).toBe(false);
  });

  it("does not chase or let anyone pay a disputed invoice, but still counts it as owed", () => {
    const flagged = invoice({ disputeReason: "not delivered", dueOn: "2026-11-01" });
    expect(isOverdue(flagged, "2026-11-28")).toBe(false);
    expect(canPay(flagged)).toBe(false);
    expect(outstandingCents([flagged])).toBe(1000);
  });

  it("cleans up dispute reasons", () => {
    expect(parseDisputeReason("  late  ")).toBe("late");
    expect(parseDisputeReason(null)).toBeNull();
    expect(parseDisputeReason(5)).toBeNull();
    expect(parseDisputeReason("   ")).toBeNull();
    expect(parseDisputeReason("")).toBeNull();
    expect(parseDisputeReason("a".repeat(200))).toBe("a".repeat(200));
    expect(parseDisputeReason("a".repeat(201))).toBeNull();
  });
});
