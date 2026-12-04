/** The orders the invoice list can be shown in. */
export type InvoiceSort = "number_desc" | "due_asc" | "due_desc";

/**
 * Read the sort choice from a request value.
 * @param value The raw `sort` value from the URL; any type, since it comes from the visitor.
 * @returns "due_asc" or "due_desc" only when value is exactly that string, otherwise "number_desc".
 */
export function parseInvoiceSort(value: unknown): InvoiceSort {
  if (value === "due_asc" || value === "due_desc") return value;
  return "number_desc";
}

const ORDER_BY: Record<InvoiceSort, string> = {
  number_desc: "i.number DESC",
  due_asc: "i.due_on ASC, i.number ASC",
  due_desc: "i.due_on DESC, i.number DESC",
};

/**
 * The SQL ORDER BY fragment for a sort. It is fixed text from a lookup table, never built from user input.
 * @param sort The chosen order; invoice number breaks ties between equal due dates.
 * @returns The fragment to put after ORDER BY.
 */
export function invoiceOrderBy(sort: InvoiceSort): string {
  return ORDER_BY[sort];
}

/**
 * What the Due column heading should link to and show.
 * @param sort The order the list is currently in; the link points to the next order in the cycle.
 * @returns The link target, the aria-sort value (undefined when not sorted by due date) and the arrow text.
 */
export function dueHeader(sort: InvoiceSort): {
  href: string;
  ariaSort: "ascending" | "descending" | undefined;
  arrow: string;
} {
  if (sort === "due_asc") return { href: "/invoices?sort=due_desc", ariaSort: "ascending", arrow: "▲" };
  if (sort === "due_desc") return { href: "/invoices?sort=due_asc", ariaSort: "descending", arrow: "▼" };
  return { href: "/invoices?sort=due_asc", ariaSort: undefined, arrow: "" };
}
