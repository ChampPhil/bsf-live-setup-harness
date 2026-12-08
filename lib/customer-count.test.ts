import { describe, expect, it } from "vitest";
import { customerCount, type Invoice } from "./invoices";

function inv(id: number, customerName: string, status: Invoice["status"]): Invoice {
  return { id, number: `INV-${id}`, customerName, customerEmail: "a@x.test", status, amountCents: 1000, currency: "usd", dueOn: "2026-12-01", sentAt: null, disputedAt: null, disputeReason: null };
}

describe("customerCount", () => {
  it("is 0 for an empty list", () => {
    expect(customerCount([])).toBe(0);
  });
  it("counts distinct names", () => {
    expect(customerCount([inv(1, "A", "sent"), inv(2, "B", "paid"), inv(3, "C", "sent")])).toBe(3);
  });
  it("counts a repeated name once", () => {
    expect(customerCount([inv(1, "A", "sent"), inv(2, "A", "paid")])).toBe(1);
  });
  it("counts customers with only draft or void invoices", () => {
    expect(customerCount([inv(1, "A", "draft"), inv(2, "B", "void")])).toBe(2);
  });
});
