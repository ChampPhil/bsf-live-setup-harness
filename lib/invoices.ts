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
  disputeReason: string | null;
}

/** The longest dispute reason we accept, in characters. */
export const DISPUTE_REASON_MAX = 200;

/** Invoices a customer actually received: sent or paid. Drafts and voids never left the building. */
export function exportable(invoices: readonly Invoice[]): Invoice[] {
  return invoices.filter((inv) => inv.status === "sent" || inv.status === "paid");
}

/** Whether the customer has disputed this invoice. A reason on file means it is disputed. */
export function isDisputed(invoice: Invoice): boolean {
  return invoice.disputeReason !== null;
}

/** Whether an invoice can be marked as disputed. Only a sent invoice that is not already disputed can. */
export function canDispute(invoice: Invoice): boolean {
  return invoice.status === "sent" && !isDisputed(invoice);
}

/**
 * Clean up a dispute reason typed by a person.
 *
 * value: the raw form value.
 * Returns the trimmed reason, or null when it is not a string or is empty or too long once trimmed.
 */
export function parseDisputeReason(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const reason = value.trim();
  return reason.length >= 1 && reason.length <= DISPUTE_REASON_MAX ? reason : null;
}

/**
 * Whether a sent invoice is past its due date and still being chased. A disputed invoice is not.
 *
 * invoice: the invoice.
 * today: the date to compare against, as YYYY-MM-DD.
 */
export function isOverdue(invoice: Invoice, today: string): boolean {
  return invoice.status === "sent" && !isDisputed(invoice) && invoice.dueOn < today;
}

/** Money still owed: every sent invoice that is not paid yet. */
export function outstandingCents(invoices: readonly Invoice[]): number {
  return sumCents(invoices.filter((inv) => inv.status === "sent").map((inv) => inv.amountCents));
}

/** Whether an invoice can still be sent. Only drafts can. */
export function canSend(invoice: Invoice): boolean {
  return invoice.status === "draft";
}

/** Whether a customer can pay this invoice online. A disputed invoice cannot be paid until the dispute is cleared. */
export function canPay(invoice: Invoice): boolean {
  return invoice.status === "sent" && !isDisputed(invoice);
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
