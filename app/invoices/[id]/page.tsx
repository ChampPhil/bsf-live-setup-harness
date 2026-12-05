import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getInvoice } from "@/lib/invoice-repo";
import { canDispute, canPay, canSend } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";
import { clearInvoiceDispute, disputeInvoice, payInvoice, sendInvoice } from "../actions";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string; sent?: string }>;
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
      <dl>
        <dt>Customer</dt><dd>{invoice.customerName}</dd>
        <dt>Status</dt><dd data-testid="status">{invoice.status}</dd>
        <dt>Amount</dt><dd>{formatMoney(invoice.amountCents, invoice.currency)}</dd>
        <dt>Due</dt><dd>{invoice.dueOn}</dd>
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
      {canDispute(invoice) && (
        <form action={disputeInvoice}>
          <input type="hidden" name="id" value={invoice.id} />
          <label>
            Reason <input type="text" name="reason" required maxLength={200} />
          </label>
          <button type="submit">Mark as disputed</button>
        </form>
      )}
      {invoice.dispute !== null && (
        <div data-testid="dispute">
          <p>
            Disputed by {invoice.dispute.byName} on{" "}
            <time dateTime={invoice.dispute.at}>{`${invoice.dispute.at.slice(0, 16).replace("T", " ")} UTC`}</time>: {invoice.dispute.reason}
          </p>
          <form action={clearInvoiceDispute}>
            <input type="hidden" name="id" value={invoice.id} />
            <button type="submit">Clear dispute</button>
          </form>
        </div>
      )}
    </section>
  );
}
