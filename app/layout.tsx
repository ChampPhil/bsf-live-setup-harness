import type { Metadata } from "next";
import type { ReactNode } from "react";
import { currentUser } from "@/lib/auth";
import { listInvoices } from "@/lib/invoice-repo";
import { overdueCount } from "@/lib/invoices";
import { appName } from "@/lib/brand";

export const metadata: Metadata = {
  title: appName(),
  description: "Invoices and payments for small studios",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const overdue = user === null ? 0 : overdueCount(await listInvoices(user.orgId), new Date().toISOString().slice(0, 10));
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
                style={{ background: "#c0392b", color: "#fff", borderRadius: 10, padding: "0 7px", fontSize: 12, alignSelf: "center" }}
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
