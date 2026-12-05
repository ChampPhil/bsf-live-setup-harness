import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getInvoice } from "@/lib/invoice-repo";
import { DISPUTE_REASON_MAX, canDispute, canPay, canSend, isDisputed } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";
import { clearInvoiceDispute, disputeInvoice, payInvoice, sendInvoice } from "../actions";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string; sent?: string; disputeError?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const flags = await searchParams;
  const invoice = await getInvoice(user.orgId, Number(id));
  if (invoice === null) notFound();
  return (
    <section>
      <h1>Invoice {invoice.number}</h1>
      {flags.sent === "1" && <p role="status">Invoice sent to {invoice.customerEmail}.</p>}
      {flags.paid === "1" && <p role="status">Payment received. Thank you.</p>}
      {flags.disputeError === "1" && <p role="alert">Give a reason of 1 to 200 characters.</p>}
      <dl>
        <dt>Customer</dt><dd>{invoice.customerName}</dd>
        <dt>Status</dt><dd data-testid="status">{invoice.status}</dd>
        <dt>Amount</dt><dd>{formatMoney(invoice.amountCents, invoice.currency)}</dd>
        <dt>Due</dt><dd>{invoice.dueOn}</dd>
        {invoice.disputeReason !== null && (
          <>
            <dt>Disputed</dt><dd data-testid="dispute-reason">{invoice.disputeReason}</dd>
          </>
        )}
      </dl>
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
      {isDisputed(invoice) && (
        <form action={clearInvoiceDispute}>
          <input type="hidden" name="id" value={invoice.id} />
          <button type="submit">Clear dispute</button>
        </form>
      )}
      {canDispute(invoice) && (
        <form action={disputeInvoice}>
          <input type="hidden" name="id" value={invoice.id} />
          <label>Dispute reason <input name="reason" required maxLength={DISPUTE_REASON_MAX} /></label>
          <button type="submit">Mark as disputed</button>
        </form>
      )}
    </section>
  );
}
