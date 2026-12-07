import { query } from "./db";
import type { Invoice, InvoiceStatus } from "./invoices";

interface InvoiceRow {
  id: number;
  number: string;
  customer_name: string;
  customer_email: string;
  status: InvoiceStatus;
  amount_cents: number;
  currency: string;
  due_on: string;
  sent_at: Date | null;
  disputed_at: Date | null;
  dispute_reason: string | null;
}

const SELECT = `
  SELECT i.id, i.number, c.name AS customer_name, c.email AS customer_email, i.status,
         i.amount_cents, i.currency, to_char(i.due_on, 'YYYY-MM-DD') AS due_on, i.sent_at,
         i.disputed_at, i.dispute_reason
    FROM invoices i JOIN customers c ON c.id = i.customer_id`;

function toInvoice(row: InvoiceRow): Invoice {
  return {
    id: row.id,
    number: row.number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    status: row.status,
    amountCents: row.amount_cents,
    currency: row.currency,
    dueOn: row.due_on,
    sentAt: row.sent_at === null ? null : row.sent_at.toISOString(),
    disputedAt: row.disputed_at === null ? null : row.disputed_at.toISOString(),
    disputeReason: row.dispute_reason,
  };
}

/** Every invoice of one org, newest number first. */
export async function listInvoices(orgId: number): Promise<Invoice[]> {
  const rows = await query<InvoiceRow>(`${SELECT} WHERE i.org_id = $1 ORDER BY i.number DESC`, [orgId]);
  return rows.map(toInvoice);
}

/** One invoice, or null when it does not exist in this org. */
export async function getInvoice(orgId: number, id: number): Promise<Invoice | null> {
  const rows = await query<InvoiceRow>(`${SELECT} WHERE i.org_id = $1 AND i.id = $2`, [orgId, id]);
  return rows[0] === undefined ? null : toInvoice(rows[0]);
}

/** Mark a draft as sent. Returns false when it was not a draft. */
export async function markSent(orgId: number, id: number): Promise<boolean> {
  const rows = await query<{ id: number }>(
    "UPDATE invoices SET status = 'sent', sent_at = now() WHERE org_id = $1 AND id = $2 AND status = 'draft' RETURNING id",
    [orgId, id],
  );
  return rows.length === 1;
}

/** Flag a sent, not yet disputed invoice as disputed with a reason. Returns false when it is not sent, already disputed, or not in this org. */
export async function setDispute(orgId: number, id: number, reason: string): Promise<boolean> {
  const rows = await query<{ id: number }>(
    "UPDATE invoices SET disputed_at = now(), dispute_reason = $3 WHERE org_id = $1 AND id = $2 AND status = 'sent' AND disputed_at IS NULL RETURNING id",
    [orgId, id, reason],
  );
  return rows.length === 1;
}

/** Clear a dispute flag and its reason. Returns false when the invoice was not disputed or not in this org. */
export async function clearDispute(orgId: number, id: number): Promise<boolean> {
  const rows = await query<{ id: number }>(
    "UPDATE invoices SET disputed_at = NULL, dispute_reason = NULL WHERE org_id = $1 AND id = $2 AND disputed_at IS NOT NULL RETURNING id",
    [orgId, id],
  );
  return rows.length === 1;
}

/** Record a completed Stripe checkout and mark the invoice paid. Safe to call twice for one session. */
export async function recordPayment(invoiceId: number, sessionId: string, amountCents: number): Promise<void> {
  await query(
    "INSERT INTO payments (invoice_id, stripe_session_id, amount_cents) VALUES ($1, $2, $3) ON CONFLICT (stripe_session_id) DO NOTHING",
    [invoiceId, sessionId, amountCents],
  );
  await query("UPDATE invoices SET status = 'paid' WHERE id = $1 AND status = 'sent'", [invoiceId]);
}

/** Keep a record of every invoice email, whichever transport sent it. */
export async function logEmail(invoiceId: number, recipient: string, subject: string, transport: string): Promise<void> {
  await query("INSERT INTO email_log (invoice_id, recipient, subject, transport) VALUES ($1, $2, $3, $4)", [invoiceId, recipient, subject, transport]);
}

/** Look up a user for sign-in. */
export async function findUserByEmail(email: string): Promise<{ id: number; orgId: number; name: string; passwordHash: string } | null> {
  const rows = await query<{ id: number; org_id: number; name: string; password_hash: string }>(
    "SELECT id, org_id, name, password_hash FROM users WHERE email = $1",
    [email.toLowerCase()],
  );
  const row = rows[0];
  return row === undefined ? null : { id: row.id, orgId: row.org_id, name: row.name, passwordHash: row.password_hash };
}

/**
 * The internal note of one invoice, or null when the invoice is not in this org.
 * `orgId` is the signed-in user's org; `id` is the invoice id. Kept off the Invoice type so it never reaches email, Stripe or CSV.
 */
export async function getInvoiceNote(orgId: number, id: number): Promise<string | null> {
  const rows = await query<{ internal_note: string }>("SELECT internal_note FROM invoices WHERE org_id = $1 AND id = $2", [orgId, id]);
  return rows[0] === undefined ? null : rows[0].internal_note;
}

/**
 * Overwrite the internal note of one invoice. `orgId` is the signed-in user's org, `id` the invoice id,
 * `note` the new text (empty clears it). Returns false when the invoice is not in this org.
 */
export async function setInvoiceNote(orgId: number, id: number, note: string): Promise<boolean> {
  const rows = await query<{ id: number }>("UPDATE invoices SET internal_note = $3 WHERE org_id = $1 AND id = $2 RETURNING id", [orgId, id, note]);
  return rows.length === 1;
}
