import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.fn();

vi.mock("@/lib/db", () => ({ query }));
vi.mock("@/lib/telemetry", () => ({ telemetryEnabled: () => false }));

const { GET } = await import("./route");

beforeEach(() => {
  query.mockReset();
});

describe("GET /api/health", () => {
  it("says ok when the database answers", async () => {
    query.mockResolvedValue([{ invoices: "3" }]);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, db: "up", invoices: 3, telemetry: false });
  });

  it("replies 503 when the database is down", async () => {
    query.mockRejectedValue(new Error("boom"));
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ ok: false, db: "down" });
  });
});
