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
  dispute: { reason: string; byName: string; at: string } | null;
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
 *
 * A disputed invoice is never overdue: the customer is not being chased while the dispute stands.
 */
export function isOverdue(invoice: Invoice, today: string): boolean {
  return invoice.status === "sent" && invoice.dispute === null && invoice.dueOn < today;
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

/**
 * Whether an invoice can be marked as disputed. Only sent invoices that are not already disputed can.
 *
 * invoice: the invoice to check.
 */
export function canDispute(invoice: Invoice): boolean {
  return invoice.status === "sent" && invoice.dispute === null;
}

/**
 * The dispute reason from a submitted form, ready to store.
 *
 * raw: the form field as the server action reads it: missing, a file, or a string. It is trimmed; anything that is not a string, is empty after trimming, or is longer than 200 characters gives null.
 */
export function disputeReason(raw: FormDataEntryValue | null): string | null {
  if (typeof raw !== "string") return null;
  const reason = raw.trim();
  return reason.length === 0 || reason.length > 200 ? null : reason;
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
