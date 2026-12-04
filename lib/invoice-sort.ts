/** The orders the invoice list can be shown in. */
export type InvoiceSort = "number_desc" | "due_asc" | "due_desc";

/**
 * Turn a raw `sort` query value into a known sort.
 * @param value The untrusted value from the URL; only the exact strings "due_asc" and "due_desc" are accepted, anything else (missing, arrays, junk) gives the default "number_desc".
 */
export function parseInvoiceSort(value: unknown): InvoiceSort {
  return value === "due_asc" || value === "due_desc" ? value : "number_desc";
}

const ORDER_BY: Record<InvoiceSort, string> = {
  number_desc: "i.number DESC",
  due_asc: "i.due_on ASC, i.number ASC",
  due_desc: "i.due_on DESC, i.number DESC",
};

/**
 * The fixed SQL ORDER BY fragment for a sort.
 * @param sort A validated sort; the fragment comes from a lookup table, never from user input. Invoice number is the tiebreaker because it is unique per org.
 */
export function invoiceOrderBy(sort: InvoiceSort): string {
  return ORDER_BY[sort];
}

/**
 * What the Due column heading needs to render.
 * @param sort The sort currently applied; the link points to the opposite due-date direction (soonest first when the list is not sorted by due date), and the arrow and aria-sort show the current direction.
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
