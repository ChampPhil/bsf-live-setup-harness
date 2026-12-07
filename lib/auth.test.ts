import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();
const redirect = vi.fn((path: string) => {
  throw new Error(`redirect:${path}`);
});

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("next-auth/providers/credentials", () => ({ default: () => ({}) }));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("./invoice-repo", () => ({ findUserByEmail: vi.fn() }));

const { currentUser, requireUser } = await import("./auth");

const user = { id: 1, orgId: 7, name: "A", email: "a@x.test" };

beforeEach(() => {
  getServerSession.mockReset();
  redirect.mockClear();
});

describe("currentUser", () => {
  it("returns the session user", async () => {
    getServerSession.mockResolvedValue({ user });
    expect(await currentUser()).toEqual(user);
  });

  it("returns null without redirecting when signed out", async () => {
    getServerSession.mockResolvedValue(null);
    expect(await currentUser()).toBeNull();
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("requireUser", () => {
  it("returns the session user", async () => {
    getServerSession.mockResolvedValue({ user });
    expect(await requireUser()).toEqual(user);
  });

  it("redirects to /login when signed out", async () => {
    getServerSession.mockResolvedValue(null);
    await expect(requireUser()).rejects.toThrow("redirect:/login");
  });
});
