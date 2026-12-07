import { describe, expect, it } from "vitest";
import { canDispute, canPay, daysLateLabel, canSend, disputeReason, exportable, isOverdue, matchingCustomer, searchTerm, outstandingCents, toCsv, type Invoice } from "./invoices";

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
    disputedAt: null,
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
});

describe("disputes", () => {
  const disputed = { disputedAt: "2026-12-05T10:00:00.000Z", disputeReason: "Not delivered" };

  it("stops calling a disputed invoice overdue but keeps it outstanding", () => {
    expect(isOverdue(invoice({ dueOn: "2026-11-01", ...disputed }), "2026-11-28")).toBe(false);
    expect(isOverdue(invoice({ dueOn: "2026-11-01" }), "2026-11-28")).toBe(true);
    expect(outstandingCents([invoice({ amountCents: 500, ...disputed })])).toBe(500);
  });

  it("only lets a sent, unflagged invoice be disputed", () => {
    expect(canDispute(invoice({}))).toBe(true);
    expect(canDispute(invoice({ status: "draft" }))).toBe(false);
    expect(canDispute(invoice({ status: "paid" }))).toBe(false);
    expect(canDispute(invoice({ status: "void" }))).toBe(false);
    expect(canDispute(invoice(disputed))).toBe(false);
  });

  it("accepts a trimmed reason of 1 to 200 characters and nothing else", () => {
    expect(disputeReason("  not delivered ")).toBe("not delivered");
    expect(disputeReason("a".repeat(200))).toBe("a".repeat(200));
    expect(disputeReason("a".repeat(201))).toBeNull();
    expect(disputeReason(null)).toBeNull();
    expect(disputeReason("")).toBeNull();
    expect(disputeReason("   ")).toBeNull();
    expect(disputeReason(new File(["x"], "x.txt"))).toBeNull();
  });
});

describe("customer search", () => {
  const people = [
    invoice({ id: 1, number: "INV-1001", customerName: "Northwind Traders" }),
    invoice({ id: 2, number: "INV-1002", customerName: "Globex Corporation", status: "void" }),
  ];

  it("reads the term from the query string", () => {
    expect(searchTerm(undefined)).toBe("");
    expect(searchTerm("  north ")).toBe("north");
    expect(searchTerm(["a", "b"])).toBe("a");
    expect(searchTerm([])).toBe("");
  });

  it("matches a case-insensitive substring of the customer name in any status", () => {
    expect(matchingCustomer(people, "GLOBEX").map((i) => i.number)).toEqual(["INV-1002"]);
    expect(matchingCustomer(people, "north").map((i) => i.number)).toEqual(["INV-1001"]);
  });

  it("returns everything for an empty term and nothing when no one matches", () => {
    expect(matchingCustomer(people, "")).toHaveLength(2);
    expect(matchingCustomer(people, "zzz")).toEqual([]);
  });
});

describe("daysLateLabel", () => {
  const today = "2026-12-05";
  const late = (dueOn: string, over: Partial<Invoice> = {}) => daysLateLabel(invoice({ dueOn, ...over }), today);

  it("says 1 day in the singular", () => {
    expect(late("2026-12-04")).toBe("1 day late");
  });

  it("counts days in the plural", () => {
    expect(late("2026-11-20")).toBe("15 days late");
  });

  it("adds chase now from exactly 30 days", () => {
    expect(late("2026-11-06")).toBe("29 days late");
    expect(late("2026-11-05")).toBe("30 days late, chase now");
    expect(late("2026-10-20")).toBe("46 days late, chase now");
  });

  it("gives null when not overdue", () => {
    expect(late("2026-12-05")).toBeNull();
    expect(late("2026-12-20")).toBeNull();
    for (const status of ["paid", "draft", "void"] as const) {
      expect(late("2026-11-01", { status })).toBeNull();
    }
  });
});
