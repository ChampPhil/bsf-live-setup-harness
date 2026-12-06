import { describe, expect, it, vi } from "vitest";
import { BLOCKED_MESSAGE, copyInvoiceNumber, selectElementText } from "./copy-number";

describe("copyInvoiceNumber", () => {
  it("writes the bare number", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const onBlocked = vi.fn();
    expect(await copyInvoiceNumber("INV-1001", { writeText }, onBlocked)).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("INV-1001");
    expect(onBlocked).not.toHaveBeenCalled();
  });
  it("reports blocked when writeText rejects", async () => {
    const onBlocked = vi.fn();
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    expect(await copyInvoiceNumber("INV-1001", { writeText }, onBlocked)).toBe("blocked");
    expect(onBlocked).toHaveBeenCalledTimes(1);
  });
  it("reports blocked without a clipboard", async () => {
    const onBlocked = vi.fn();
    expect(await copyInvoiceNumber("INV-1001", undefined, onBlocked)).toBe("blocked");
    expect(onBlocked).toHaveBeenCalledTimes(1);
  });
});

describe("selectElementText", () => {
  function fake(el: unknown) {
    const selection = { removeAllRanges: vi.fn(), addRange: vi.fn() };
    const range = { selectNodeContents: vi.fn() };
    const doc = { getElementById: vi.fn().mockReturnValue(el), createRange: () => range, getSelection: () => selection };
    return { doc, selection, range };
  }
  it("selects the element contents", () => {
    const el = {};
    const { doc, selection, range } = fake(el);
    selectElementText(doc, "invoice-number");
    expect(doc.getElementById).toHaveBeenCalledWith("invoice-number");
    expect(selection.removeAllRanges).toHaveBeenCalled();
    expect(range.selectNodeContents).toHaveBeenCalledWith(el);
    expect(selection.addRange).toHaveBeenCalledWith(range);
  });
  it("does nothing when the element is missing", () => {
    const { doc, selection } = fake(null);
    selectElementText(doc, "nope");
    expect(selection.removeAllRanges).not.toHaveBeenCalled();
  });
  it("does nothing without a selection", () => {
    const doc = { getElementById: () => ({}), createRange: vi.fn(), getSelection: () => null };
    selectElementText(doc, "x");
    expect(doc.createRange).not.toHaveBeenCalled();
  });
  it("has the exact message", () => {
    expect(BLOCKED_MESSAGE).toBe("Clipboard blocked. The number is selected; press Ctrl+C to copy it.");
  });
});
