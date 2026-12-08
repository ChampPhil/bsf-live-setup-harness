import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactNode } from "react";

(globalThis as { React?: typeof React }).React = React;

vi.mock("@/lib/brand", () => ({ appName: () => "Ledgerly" }));

const { default: Home } = await import("./page");

function texts(node: ReactNode): string[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(texts);
  return texts((node as { props?: { children?: ReactNode } }).props?.children);
}

describe("Home", () => {
  it("names the product and links to sign in", () => {
    const all = texts(Home()).join("");
    expect(all).toContain("Ledgerly: invoices that get paid");
    expect(all).toContain("Sign in");
  });
});
