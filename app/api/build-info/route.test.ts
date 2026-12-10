import { beforeEach, describe, expect, it, vi } from "vitest";

const getServerSession = vi.fn();

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));

const { GET } = await import("./route");

beforeEach(() => {
  getServerSession.mockReset();
});

describe("GET /api/build-info", () => {
  it("refuses a visitor who is not signed in", async () => {
    getServerSession.mockResolvedValue(null);
    const res = await GET();
    expect(res.status).toBe(401);
    expect(await res.text()).not.toContain("build");
  });

  it("returns the build for a signed-in user", async () => {
    getServerSession.mockResolvedValue({ user: { orgId: 7 } });
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ build: "1" });
  });
});
