import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();
const redirect = vi.fn((to: string) => {
  throw new Error(`redirect:${to}`);
});
vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("next-auth/providers/credentials", () => ({ default: () => ({}) }));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("./invoice-repo", () => ({ findUserByEmail: vi.fn() }));

const user = { id: 1, orgId: 2, name: "A", email: "a@x.test" };

describe("session helpers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("currentUser returns the user, or null without redirecting", async () => {
    const { currentUser } = await import("./auth");
    getServerSession.mockResolvedValueOnce({ user });
    expect(await currentUser()).toEqual(user);
    getServerSession.mockResolvedValueOnce(null);
    expect(await currentUser()).toBeNull();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("requireUser redirects to /login when signed out", async () => {
    const { requireUser } = await import("./auth");
    getServerSession.mockResolvedValueOnce({ user });
    expect(await requireUser()).toEqual(user);
    getServerSession.mockResolvedValueOnce(null);
    await expect(requireUser()).rejects.toThrow("redirect:/login");
  });
});
