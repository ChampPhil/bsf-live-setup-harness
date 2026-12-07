import { describe, expect, it, vi } from "vitest";
import { copyLink } from "./copy-link";

describe("copyLink", () => {
  it("writes the exact href and resolves true", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    await expect(copyLink({ writeText }, "http://localhost:3000/invoices/1")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("http://localhost:3000/invoices/1");
  });

  it("resolves false without throwing when the write is refused", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("NotAllowedError"));
    await expect(copyLink({ writeText }, "http://x.test/")).resolves.toBe(false);
  });
});
