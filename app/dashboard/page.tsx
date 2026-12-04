import { requireUser } from "@/lib/auth";
import { listInvoices } from "@/lib/invoice-repo";
import { outstandingCents } from "@/lib/invoices";
import { formatMoney } from "@/lib/money";
import { SignOutButton } from "@/components/SignOutButton";
import { overdueSummary } from "./overdue";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await requireUser();
  const invoices = await listInvoices(user.orgId);
  const today = new Date().toISOString().slice(0, 10);
  const summary = overdueSummary(invoices, today);
  const color = summary.tone === "alert" ? "#b91c1c" : "#111";
  return (
    <section>
      <h1>{`Welcome back, ${user.name}`}</h1>
      <div
        data-testid="overdue-tile"
        data-tone={summary.tone}
        style={{
          display: "inline-block",
          minWidth: 200,
          padding: "16px 20px",
          marginBottom: 16,
          borderRadius: 8,
          border: summary.tone === "alert" ? "1px solid #fca5a5" : "1px solid #ddd",
          background: summary.tone === "alert" ? "#fef2f2" : "#f5f5f5",
          color,
        }}
      >
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>Overdue invoices</p>
        <p data-testid="overdue" style={{ margin: 0, fontSize: 40, fontWeight: 700, lineHeight: 1.1, color }}>
          {summary.count}
        </p>
      </div>
      <dl>
        <dt>Outstanding</dt>
        <dd data-testid="outstanding">{formatMoney(outstandingCents(invoices))}</dd>
        <dt>Drafts</dt>
        <dd>{invoices.filter((inv) => inv.status === "draft").length}</dd>
      </dl>
      <p>
        <a href="/invoices">See all invoices</a>
      </p>
      <SignOutButton />
    </section>
  );
}
