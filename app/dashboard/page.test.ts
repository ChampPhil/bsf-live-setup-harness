import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

// vitest compiles the page with the classic JSX transform, which needs React in scope.
(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));
vi.mock("@/components/SignOutButton", () => ({ SignOutButton: () => null }));

const { default: Dashboard } = await import("./page");

function inv(id: number, status: string, amountCents: number, dueOn: string, disputedAt: string | null = null) {
  return { id, number: `INV-${id}`, customerName: "Acme", customerEmail: "a@x.test", status, amountCents, currency: "usd", dueOn, sentAt: null, disputedAt, disputeReason: null };
}

interface El {
  props?: { children?: ReactNode; "data-testid"?: string };
}

/** The rendered text of the element with this data-testid, found without a DOM. */
function byTestId(node: ReactNode, id: string): string | undefined {
  if (node === null || node === undefined || typeof node === "boolean" || typeof node === "string" || typeof node === "number") return undefined;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = byTestId(child, id);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  const props = (node as El).props;
  if (props?.["data-testid"] === id) return flatten(props.children);
  return byTestId(props?.children, id);
}

function flatten(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flatten).join("");
  return flatten((node as El).props?.children);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-08T12:00:00Z"));
  requireUser.mockResolvedValue({ orgId: 7, name: "Dana" });
  listInvoices.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Dashboard", () => {
  it("scopes the query to the signed-in org and greets the user", async () => {
    listInvoices.mockResolvedValue([]);
    const page = await Dashboard();
    expect(listInvoices).toHaveBeenCalledWith(7);
    expect(flatten(page as ReactNode)).toContain("Welcome back, Dana");
  });

  it("sums only sent invoices as outstanding and counts overdue ones, skipping disputed", async () => {
    listInvoices.mockResolvedValue([
      inv(1, "sent", 10000, "2026-12-01"),
      inv(2, "sent", 2550, "2026-12-20"),
      inv(3, "paid", 99900, "2026-11-01"),
      inv(4, "sent", 500, "2026-11-01", "2026-11-15T00:00:00.000Z"),
      inv(5, "draft", 700, "2026-11-01"),
    ]);
    const page = (await Dashboard()) as ReactNode;
    expect(byTestId(page, "outstanding")).toBe("$130.50");
    expect(byTestId(page, "overdue")).toBe("1");
  });

  it("shows zero overdue and nothing outstanding for an empty org", async () => {
    listInvoices.mockResolvedValue([]);
    const page = (await Dashboard()) as ReactNode;
    expect(byTestId(page, "overdue")).toBe("0");
    expect(byTestId(page, "outstanding")).toBe("$0.00");
  });
});
