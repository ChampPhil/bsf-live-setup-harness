import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.fn();
vi.mock("@/lib/db", () => ({ query }));
vi.mock("@/lib/telemetry", () => ({ telemetryEnabled: () => false }));

const { GET } = await import("./route");

beforeEach(() => query.mockReset());

describe("GET /api/health", () => {
  it("reports the database up", async () => {
    query.mockResolvedValue([{ invoices: "6" }]);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, db: "up", invoices: 6 });
  });

  it("answers 503 when the database is down", async () => {
    query.mockRejectedValueOnce(new Error("refused"));
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ ok: false, db: "down" });
  });
});
