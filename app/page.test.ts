import React from "react";
(globalThis as { React?: unknown }).React = React;
import { describe, expect, it } from "vitest";
const { default: Home, dynamic } = await import("./page");

type Node = { type?: unknown; props?: { children?: unknown } } | string | null | undefined;

function find(node: unknown, tag: string): Node[] {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap((n) => find(n, tag));
  const el = node as { type?: unknown; props?: { children?: unknown } };
  const own = el.type === tag ? [el] : [];
  return [...own, ...find(el.props?.children, tag)];
}

describe("home page", () => {
  it("renders per request, not at build time", () => {
    expect(dynamic).toBe("force-dynamic");
  });

  it("has a footer with the app name and the current year", () => {
    const footers = find(Home(), "footer");
    expect(footers).toHaveLength(1);
    const text = (footers[0] as { props: { children: string } }).props.children;
    expect(text).toBe(`Ledgerly ${new Date().getFullYear()}`);
  });
});
