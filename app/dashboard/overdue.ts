import { isOverdue, type Invoice } from "@/lib/invoices";

export type OverdueTone = "alert" | "quiet";

export interface OverdueSummary {
  count: number;
  tone: OverdueTone;
}

/**
 * How many invoices are overdue, and how loudly to show it.
 *
 * invoices: the org's invoices.
 * today: the date to compare against, as YYYY-MM-DD.
 */
export function overdueSummary(invoices: readonly Invoice[], today: string): OverdueSummary {
  const count = invoices.filter((inv) => isOverdue(inv, today)).length;
  return { count, tone: count > 0 ? "alert" : "quiet" };
}

const TONES = {
  alert: { border: "1px solid #fca5a5", background: "#fef2f2", color: "#b91c1c" },
  quiet: { border: "1px solid #ddd", background: "#f5f5f5", color: "#111" },
} as const;

/**
 * Inline style for the overdue tile box.
 *
 * tone: how loudly to show the count.
 */
export function tileStyle(tone: OverdueTone) {
  return {
    display: "inline-block",
    minWidth: 200,
    padding: "16px 20px",
    marginBottom: 16,
    borderRadius: 8,
    ...TONES[tone],
  } as const;
}

/**
 * Text colour for the big overdue number.
 *
 * tone: how loudly to show the count.
 */
export function numberColor(tone: OverdueTone): string {
  return TONES[tone].color;
}
