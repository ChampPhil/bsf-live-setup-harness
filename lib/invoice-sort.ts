/** How the invoice list is ordered. */
export type InvoiceSort = "number_desc" | "due_asc" | "due_desc";

/**
 * Read the sort choice from request data.
 * @param value The raw `sort` search param; anything other than the exact strings "due_asc" or "due_desc" gives the default.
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
 * The fixed SQL ORDER BY fragment for a sort, never built from user input.
 * @param sort The already-parsed sort choice; number is the tiebreaker because it is unique per org.
 */
export function invoiceOrderBy(sort: InvoiceSort): string {
  return ORDER_BY[sort];
}

/**
 * What the Due column header needs: where it links, its aria-sort, and an arrow.
 * @param sort The current sort; the link always points at the opposite due direction, soonest first from any other state.
 */
export function dueHeader(sort: InvoiceSort): { href: string; ariaSort: "ascending" | "descending" | undefined; arrow: string } {
  if (sort === "due_asc") return { href: "/invoices?sort=due_desc", ariaSort: "ascending", arrow: "▲" };
  if (sort === "due_desc") return { href: "/invoices?sort=due_asc", ariaSort: "descending", arrow: "▼" };
  return { href: "/invoices?sort=due_asc", ariaSort: undefined, arrow: "" };
}
