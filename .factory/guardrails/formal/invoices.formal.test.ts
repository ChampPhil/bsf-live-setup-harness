// Formal guardrail: the invoice lifecycle. Exhaustive over every status, so no state is left unchecked.
// INVOICES_MODULE lets the seeded-violation run point this proof at a deliberately broken copy.
import { describe, expect, it } from "vitest";

type Status = "draft" | "sent" | "paid" | "void";
interface Inv {
  id: number; number: string; customerName: string; customerEmail: string;
  status: Status; amountCents: number; currency: string; dueOn: string; sentAt: string | null;
}

const target = process.env.INVOICES_MODULE ?? "@/lib/invoices";
const lib = (await import(/* @vite-ignore */ target)) as {
  canSend: (i: Inv) => boolean;
  canPay: (i: Inv) => boolean;
  exportable: (i: readonly Inv[]) => Inv[];
  isOverdue: (i: Inv, today: string) => boolean;
  outstandingCents: (i: readonly Inv[]) => number;
  toCsv: (i: readonly Inv[]) => string;
};

const STATUSES: Status[] = ["draft", "sent", "paid", "void"];
const make = (status: Status, n: number, amountCents = 1000 * n, dueOn = "2026-01-15"): Inv => ({
  id: n, number: `INV-${1000 + n}`, customerName: `Customer ${n}`, customerEmail: `c${n}@example.test`,
  status, amountCents, currency: "usd", dueOn, sentAt: null,
});

describe("invoice lifecycle", () => {
  it("only drafts can be sent and only sent invoices can be paid", () => {
    for (const s of STATUSES) {
      expect(lib.canSend(make(s, 1))).toBe(s === "draft");
      expect(lib.canPay(make(s, 1))).toBe(s === "sent");
    }
  });

  it("only sent invoices can be overdue, and only after the due date", () => {
    for (const s of STATUSES) {
      expect(lib.isOverdue(make(s, 1), "2026-02-01")).toBe(s === "sent");
      expect(lib.isOverdue(make(s, 1), "2026-01-15")).toBe(false);
      expect(lib.isOverdue(make(s, 1), "2026-01-01")).toBe(false);
    }
  });

  it("drafts and voids never leave the building, in the export or the money owed", () => {
    // Every combination of statuses over four invoices.
    for (let mask = 0; mask < 4 ** 4; mask += 1) {
      const invoices = [0, 1, 2, 3].map((i) => make(STATUSES[Math.floor(mask / 4 ** i) % 4] as Status, i + 1));
      const out = lib.exportable(invoices);
      expect(out.every((i) => i.status === "sent" || i.status === "paid")).toBe(true);
      expect(out.length).toBe(invoices.filter((i) => i.status === "sent" || i.status === "paid").length);
      expect(lib.outstandingCents(invoices)).toBe(
        invoices.filter((i) => i.status === "sent").reduce((t, i) => t + i.amountCents, 0),
      );
      const csv = lib.toCsv(invoices);
      expect(csv.split("\n").filter(Boolean).length).toBe(out.length + 1);
      for (const i of invoices) {
        expect(csv.includes(i.number)).toBe(i.status === "sent" || i.status === "paid");
      }
    }
  });
});
