import { sumCents } from "./money";

export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export interface Invoice {
  id: number;
  number: string;
  customerName: string;
  customerEmail: string;
  status: InvoiceStatus;
  amountCents: number;
  currency: string;
  dueOn: string;
  sentAt: string | null;
}

/** Invoices a customer actually received: sent or paid. Drafts and voids never left the building. */
export function exportable(invoices: readonly Invoice[]): Invoice[] {
  return invoices.filter((inv) => inv.status === "sent" || inv.status === "paid");
}

/**
 * Whether a sent invoice is past its due date.
 *
 * invoice: the invoice.
 * today: the date to compare against, as YYYY-MM-DD.
 */
export function isOverdue(invoice: Invoice, today: string): boolean {
  return invoice.status === "sent" && invoice.dueOn < today;
}

/**
 * How late an overdue invoice is, as a short label, or null when it is not overdue.
 *
 * invoice: the invoice; only a sent invoice past its due date gets a label (see isOverdue).
 * today: the date to compare against, as YYYY-MM-DD. The label adds ", chase now" once the invoice is 30 or more days late.
 */
export function daysLateLabel(invoice: Invoice, today: string): string | null {
  if (!isOverdue(invoice, today)) return null;
  const days = (Date.parse(today) - Date.parse(invoice.dueOn)) / 86400000;
  const label = `${days} ${days === 1 ? "day" : "days"} late`;
  return days >= 30 ? `${label}, chase now` : label;
}

/** Money still owed: every sent invoice that is not paid yet. */
export function outstandingCents(invoices: readonly Invoice[]): number {
  return sumCents(invoices.filter((inv) => inv.status === "sent").map((inv) => inv.amountCents));
}

/** Whether an invoice can still be sent. Only drafts can. */
export function canSend(invoice: Invoice): boolean {
  return invoice.status === "draft";
}

/** Whether a customer can pay this invoice online. */
export function canPay(invoice: Invoice): boolean {
  return invoice.status === "sent";
}

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/**
 * The CSV the export button downloads: a header row, then one row per exportable invoice.
 *
 * invoices: every invoice; drafts and voids are left out here.
 */
export function toCsv(invoices: readonly Invoice[]): string {
  const rows = [["number", "customer", "status", "amount", "currency", "due_on"]];
  for (const inv of exportable(invoices)) {
    rows.push([inv.number, inv.customerName, inv.status, (inv.amountCents / 100).toFixed(2), inv.currency, inv.dueOn]);
  }
  return `${rows.map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
}

/**
 * The customer search term from the page's query string.
 *
 * raw: the `q` value as Next hands it over: missing, one string, or a list when the parameter repeats. The first value is used and trimmed; anything missing gives an empty string.
 */
export function searchTerm(raw: string | string[] | undefined): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  return (first ?? "").trim();
}

/**
 * The invoices whose customer name contains the search term, ignoring case, in every status.
 *
 * invoices: the full list to narrow; it is not changed.
 * term: the already trimmed search term; an empty term keeps every invoice.
 */
export function matchingCustomer(invoices: readonly Invoice[], term: string): Invoice[] {
  const needle = term.toLowerCase();
  return invoices.filter((inv) => inv.customerName.toLowerCase().includes(needle));
}
