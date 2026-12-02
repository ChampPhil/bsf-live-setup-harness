import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();
const redirect = vi.fn(() => {
  throw new Error("redirected");
});

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("next-auth/providers/credentials", () => ({ default: () => ({}) }));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("./invoice-repo", () => ({ findUserByEmail: vi.fn() }));

const { currentUser, requireUser } = await import("./auth");

const user = { id: 1, orgId: 2, name: "A", email: "a@x.test" };

describe("auth", () => {
  beforeEach(() => {
    getServerSession.mockReset();
    redirect.mockClear();
  });

  it("currentUser returns the session user, or null without redirecting", async () => {
    getServerSession.mockResolvedValueOnce({ user });
    expect(await currentUser()).toEqual(user);
    getServerSession.mockResolvedValueOnce(null);
    expect(await currentUser()).toBeNull();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("requireUser redirects to /login when signed out", async () => {
    getServerSession.mockResolvedValueOnce(null);
    await expect(requireUser()).rejects.toThrow("redirected");
    expect(redirect).toHaveBeenCalledWith("/login");
    getServerSession.mockResolvedValueOnce({ user });
    expect(await requireUser()).toEqual(user);
  });
});
