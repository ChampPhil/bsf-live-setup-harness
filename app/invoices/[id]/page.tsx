import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getInvoice, getInvoiceNote } from "@/lib/invoice-repo";
import { canDispute, canPay, canSend } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";
import { clearInvoiceDispute, disputeInvoice, payInvoice, saveInvoiceNote, sendInvoice } from "../actions";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string; sent?: string; dispute_error?: string; noted?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const flags = await searchParams;
  const invoice = await getInvoice(user.orgId, Number(id));
  if (invoice === null) notFound();
  const note = (await getInvoiceNote(user.orgId, invoice.id)) ?? "";
  return (
    <section>
      <h1>Invoice {invoice.number}</h1>
      {flags.sent === "1" && <p role="status">Invoice sent to {invoice.customerEmail}.</p>}
      {flags.paid === "1" && <p role="status">Payment received. Thank you.</p>}
      {flags.noted === "1" && <p role="status">Note saved.</p>}
      <dl>
        <dt>Customer</dt><dd>{invoice.customerName}</dd>
        <dt>Status</dt><dd data-testid="status">{invoice.status}{invoice.disputedAt !== null && <> <strong data-testid="disputed">Disputed</strong></>}</dd>
        {invoice.disputeReason !== null && <><dt>Reason</dt><dd>{invoice.disputeReason}</dd></>}
        <dt>Amount</dt><dd>{formatMoney(invoice.amountCents, invoice.currency)}</dd>
        <dt>Due</dt><dd>{invoice.dueOn}</dd>
      </dl>
      <form action={saveInvoiceNote}>
        <h2>Internal note</h2>
        <p>Only your team sees this. It is never sent to the customer.</p>
        <label htmlFor="internal-note">Note</label>
        <textarea id="internal-note" name="note" maxLength={500} rows={3} defaultValue={note} />
        <input type="hidden" name="id" value={invoice.id} />
        <button type="submit">Save note</button>
      </form>
      {canSend(invoice) && (
        <form action={sendInvoice}>
          <input type="hidden" name="id" value={invoice.id} />
          <button type="submit">Send invoice</button>
        </form>
      )}
      {canPay(invoice) && (
        <form action={payInvoice}>
          <input type="hidden" name="id" value={invoice.id} />
          <button type="submit">Pay with card</button>
        </form>
      )}
      {invoice.disputedAt !== null && (
        <form action={clearInvoiceDispute}>
          <input type="hidden" name="id" value={invoice.id} />
          <button type="submit">Clear dispute</button>
        </form>
      )}
      {canDispute(invoice) && (
        <form action={disputeInvoice}>
          <input type="hidden" name="id" value={invoice.id} />
          <label>
            Dispute reason <input type="text" name="reason" required maxLength={200} />
          </label>{" "}
          <button type="submit">Mark as disputed</button>
        </form>
      )}
      {flags.dispute_error === "1" && <p role="alert">Give a reason of 1 to 200 characters.</p>}
    </section>
  );
}
