import { requireUser } from "@/lib/auth";
import { listInvoices } from "@/lib/invoice-repo";
import { daysLateLabel, exportable } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const user = await requireUser();
  const invoices = await listInvoices(user.orgId);
  const today = new Date().toISOString().slice(0, 10);
  const shareable = exportable(invoices).length;
  return (
    <section>
      <h1>Invoices</h1>
      <p>
        <a href="/invoices/export" download>Export {shareable} invoices as CSV</a>
      </p>
      <table cellPadding={6}>
        <thead>
          <tr><th>Number</th><th>Customer</th><th>Status</th><th>Amount</th><th>Due</th></tr>
        </thead>
        <tbody>
          {invoices.map((inv) => {
            const label = daysLateLabel(inv, today);
            return (
            <tr key={inv.id}>
              <td><a href={`/invoices/${inv.id}`}>{inv.number}</a></td>
              <td>{inv.customerName}</td>
              <td>{inv.status}</td>
              <td>{formatMoney(inv.amountCents, inv.currency)}</td>
              <td>
                {inv.dueOn}
                {label !== null && (
                  <>
                    <br />
                    <small data-testid="days-late">{label}</small>
                  </>
                )}
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
