import { isOverdue, type Invoice } from "@/lib/invoices";

export type OverdueTone = "alert" | "quiet";

export interface OverdueSummary {
  count: number;
  tone: OverdueTone;
}

/**
 * How many invoices are overdue, and how loudly the dashboard should say so.
 *
 * invoices: the org's invoices.
 * today: the date to compare against, as YYYY-MM-DD.
 */
export function overdueSummary(invoices: readonly Invoice[], today: string): OverdueSummary {
  const count = invoices.filter((inv) => isOverdue(inv, today)).length;
  return { count, tone: count > 0 ? "alert" : "quiet" };
}
