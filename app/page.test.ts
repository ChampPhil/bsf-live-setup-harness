import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Home", () => {
  const html = renderToStaticMarkup(Home());

  it("shows the new tagline", () => {
    expect(html).toContain("<p>Get paid faster, with less chasing.</p>");
    expect(html).not.toContain("see what is still owed at a glance");
  });

  it("keeps the heading and sign in link", () => {
    expect(html).toMatch(/<h1>Ledgerly/);
    expect(html).toContain('<a href="/login">Sign in</a>');
  });
});
