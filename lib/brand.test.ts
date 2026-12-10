import { describe, expect, it } from "vitest";
import { footerText } from "./brand";

describe("footerText", () => {
  it("joins the app name and the year", () => {
    expect(footerText("Ledgerly", new Date(2026, 5, 1))).toBe("Ledgerly 2026");
  });

  it("follows a renamed app and a year rollover", () => {
    expect(footerText("Acme", new Date(2031, 0, 1))).toBe("Acme 2031");
  });
});
