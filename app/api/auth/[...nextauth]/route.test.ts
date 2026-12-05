import { describe, expect, it, vi } from "vitest";

const handler = vi.fn();
vi.mock("next-auth", () => ({ default: vi.fn(() => handler) }));
vi.mock("@/lib/auth", () => ({ authOptions: { marker: true } }));

describe("auth route", () => {
  it("serves GET and POST from one NextAuth handler built from authOptions", async () => {
    const NextAuth = (await import("next-auth")).default;
    const route = await import("./route");
    expect(NextAuth).toHaveBeenCalledWith({ marker: true });
    expect(route.GET).toBe(handler);
    expect(route.POST).toBe(handler);
  });
});
