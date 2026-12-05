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

/** The longest dispute reason, in characters, after trimming. */
export const DISPUTE_REASON_MAX = 200;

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
  return invoice.status === "sent" && !isDisputed(invoice) && invoice.dueOn < today;
}

/** Money still owed: every sent invoice that is not paid yet and not disputed. */
export function outstandingCents(invoices: readonly Invoice[]): number {
  return sumCents(invoices.filter((inv) => inv.status === "sent" && !isDisputed(inv)).map((inv) => inv.amountCents));
}

/** Whether an invoice can still be sent. Only drafts can. */
export function canSend(invoice: Invoice): boolean {
  return invoice.status === "draft";
}

/** Whether a customer can pay this invoice online. */
export function canPay(invoice: Invoice): boolean {
  return invoice.status === "sent" && !isDisputed(invoice);
}

/** Whether the customer has disputed this invoice. A recorded reason is the flag. */
export function isDisputed(invoice: Invoice): boolean {
  return invoice.disputeReason !== null;
}

/** Whether an invoice can be marked disputed. Only sent invoices that are not already disputed can. */
export function canDispute(invoice: Invoice): boolean {
  return invoice.status === "sent" && !isDisputed(invoice);
}

/**
 * Read a dispute reason typed into a form.
 *
 * raw: the submitted value, of unknown type.
 * Returns the trimmed reason when it is a string of 1 to 200 characters after trimming, otherwise null.
 */
export function parseDisputeReason(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const reason = raw.trim();
  return reason.length >= 1 && reason.length <= DISPUTE_REASON_MAX ? reason : null;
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
