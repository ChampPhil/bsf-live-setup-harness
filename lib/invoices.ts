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
  disputedAt: string | null;
  disputeReason: string | null;
}

/** Invoices a customer actually received: sent or paid. Drafts and voids never left the building. */
export function exportable(invoices: readonly Invoice[]): Invoice[] {
  return invoices.filter((inv) => inv.status === "sent" || inv.status === "paid");
}

/**
 * Whether a sent invoice is past its due date and not disputed. A disputed invoice is not chased.
 *
 * invoice: the invoice.
 * today: the date to compare against, as YYYY-MM-DD.
 */
export function isOverdue(invoice: Invoice, today: string): boolean {
  return invoice.status === "sent" && invoice.disputedAt === null && invoice.dueOn < today;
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

/** Whether an invoice can be flagged as disputed: it is sent and not flagged yet. */
export function canDispute(invoice: Invoice): boolean {
  return invoice.status === "sent" && invoice.disputedAt === null;
}

/**
 * The dispute reason from a submitted form field.
 *
 * raw: the form value: missing, a string, or an uploaded file. A string is trimmed and returned when it is 1 to 200 characters long; anything else gives null.
 */
export function disputeReason(raw: FormDataEntryValue | null): string | null {
  if (typeof raw !== "string") return null;
  const reason = raw.trim();
  return reason.length >= 1 && reason.length <= 200 ? reason : null;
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

/**
 * How late an overdue invoice is, as a short label, or null when it is not overdue.
 *
 * invoice: the invoice; only one that isOverdue gets a label.
 * today: the date to compare against, as YYYY-MM-DD. The label counts whole days since the due date and adds ", chase now" from 30 days on.
 */
export function daysLateLabel(invoice: Invoice, today: string): string | null {
  if (!isOverdue(invoice, today)) return null;
  const days = (Date.parse(today) - Date.parse(invoice.dueOn)) / 86400000;
  return `${days} ${days === 1 ? "day" : "days"} late${days >= 30 ? ", chase now" : ""}`;
}
