import { describe, expect, it } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

(globalThis as { React?: typeof React }).React = React;

const { CopyLinkButton } = await import("./CopyLinkButton");

describe("CopyLinkButton", () => {
  it("renders a Copy link button and no Copied message", () => {
    const html = renderToStaticMarkup(React.createElement(CopyLinkButton));
    expect(html).toContain("<button");
    expect(html).toContain("Copy link");
    expect(html).not.toContain("Copied");
    expect(html).not.toContain("Copy URL");
  });
});
