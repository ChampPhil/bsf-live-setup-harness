import { beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

const requireUser = vi.fn();
vi.mock("@/lib/auth", () => ({ requireUser }));
vi.mock("./PublishableKey", () => ({ PublishableKey: () => null }));

const { default: BillingSettings } = await import("./page");

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

beforeEach(() => {
  requireUser.mockReset();
  requireUser.mockResolvedValue({ orgId: 7, email: "alice@acme.test" });
});

describe("BillingSettings", () => {
  it("requires a session and shows who is signed in", async () => {
    const all = texts(await BillingSettings()).join("");
    expect(requireUser).toHaveBeenCalled();
    expect(all).toContain("Signed in as alice@acme.test");
  });
});
