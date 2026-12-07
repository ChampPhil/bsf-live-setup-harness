import { describe, expect, it } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CopyNumberButton } from "./CopyNumberButton";

(globalThis as { React?: typeof React }).React = React;

describe("CopyNumberButton", () => {
  it("renders a Copy number button and no alert", () => {
    const html = renderToStaticMarkup(React.createElement(CopyNumberButton, { number: "INV-0042", targetId: "invoice-number" }));
    expect(html).toContain('type="button"');
    expect(html).toContain("Copy number");
    expect(html).not.toContain("alert");
  });
});
