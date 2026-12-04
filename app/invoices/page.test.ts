import { beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";

globalThis.React = React;

const requireUser = vi.fn();
const listInvoices = vi.fn();

vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("@/lib/invoice-repo", () => ({ listInvoices }));

const { default: InvoicesPage } = await import("./page");

beforeEach(() => {
  requireUser.mockReset().mockResolvedValue({ orgId: 7 });
  listInvoices.mockReset().mockResolvedValue([]);
});

describe("invoices page sort", () => {
  it("passes a due sort from the URL to the repo, scoped to the user's org", async () => {
    await InvoicesPage({ searchParams: Promise.resolve({ sort: "due_asc" }) });
    expect(listInvoices).toHaveBeenCalledWith(7, "due_asc");
  });

  it("falls back to the default order for junk", async () => {
    await InvoicesPage({ searchParams: Promise.resolve({ sort: "bogus" }) });
    expect(listInvoices).toHaveBeenCalledWith(7, "number_desc");
  });
});
