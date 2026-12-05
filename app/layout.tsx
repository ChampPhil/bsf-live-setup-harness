import type { Metadata } from "next";
import type { ReactNode } from "react";
import { appName } from "@/lib/brand";
import { currentUser } from "@/lib/auth";
import { listInvoices } from "@/lib/invoice-repo";
import { overdueCount } from "@/lib/invoices";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: appName(),
  description: "Invoices and payments for small studios",
};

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
                style={{ marginLeft: -6, background: "#b91c1c", color: "#fff", borderRadius: 999, padding: "0 7px", fontSize: 12, lineHeight: "18px" }}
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
