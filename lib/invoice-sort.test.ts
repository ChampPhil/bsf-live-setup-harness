import { describe, expect, it } from "vitest";
import { dueHeader, invoiceOrderBy, parseInvoiceSort } from "./invoice-sort";

describe("parseInvoiceSort", () => {
  it("keeps the two due sorts", () => {
    expect(parseInvoiceSort("due_asc")).toBe("due_asc");
    expect(parseInvoiceSort("due_desc")).toBe("due_desc");
  });
  it("falls back to the default", () => {
    for (const v of [undefined, "bogus", "", ["due_asc"], 5, null]) {
      expect(parseInvoiceSort(v)).toBe("number_desc");
    }
  });
});

describe("invoiceOrderBy", () => {
  it("returns fixed fragments with a number tiebreaker", () => {
    expect(invoiceOrderBy("number_desc")).toBe("i.number DESC");
    expect(invoiceOrderBy("due_asc")).toBe("i.due_on ASC, i.number ASC");
    expect(invoiceOrderBy("due_desc")).toBe("i.due_on DESC, i.number DESC");
  });
});

describe("dueHeader", () => {
  it("flips direction and shows the arrow", () => {
    expect(dueHeader("due_asc")).toEqual({ href: "/invoices?sort=due_desc", ariaSort: "ascending", arrow: "▲" });
    expect(dueHeader("due_desc")).toEqual({ href: "/invoices?sort=due_asc", ariaSort: "descending", arrow: "▼" });
    expect(dueHeader("number_desc")).toEqual({ href: "/invoices?sort=due_asc", ariaSort: undefined, arrow: "" });
  });
});
