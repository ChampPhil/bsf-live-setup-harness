import type { Metadata } from "next";
import type { ReactNode } from "react";
import { appName } from "@/lib/brand";
import { currentUser } from "@/lib/auth";
import { listInvoices } from "@/lib/invoice-repo";
import { overdueCount } from "@/lib/invoices";

export const metadata: Metadata = {
  title: appName(),
  description: "Invoices and payments for small studios",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const today = new Date().toISOString().slice(0, 10);
  const overdue = user === null ? 0 : overdueCount(await listInvoices(user.orgId), today);
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, color: "#111" }}>
        <header style={{ display: "flex", gap: 16, alignItems: "center", padding: "12px 24px", borderBottom: "1px solid #ddd" }}>
          <a href="/" style={{ fontWeight: 700, textDecoration: "none", color: "inherit" }}>{appName()}</a>
          <nav style={{ display: "flex", gap: 12 }}>
            <a href="/dashboard">Dashboard</a>
            <a href="/invoices">Invoices</a>
            {overdue > 0 && (
              <span
                data-testid="overdue-badge"
                aria-label={`${overdue} overdue invoices`}
                style={{ background: "#c0392b", color: "#fff", borderRadius: 999, fontSize: 12, padding: "1px 7px", marginLeft: -6 }}
              >
                {overdue}
              </span>
            )}
            <a href="/settings/billing">Billing</a>
          </nav>
        </header>
        <main style={{ padding: 24, maxWidth: 960 }}>{children}</main>
      </body>
    </html>
  );
}
