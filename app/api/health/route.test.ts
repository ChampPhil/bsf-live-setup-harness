import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.fn();

vi.mock("@/lib/db", () => ({ query }));

const { GET } = await import("./route");

beforeEach(() => {
  query.mockReset();
});

describe("GET /api/health", () => {
  it("says ok when the database answers", async () => {
    query.mockResolvedValue([{ "?column?": 1 }]);
    const res = await GET();
    expect(res.status).toBe(200);
    const body: { ok: boolean; db: string; invoices?: number; telemetry: boolean } = await res.json();
    expect(body.ok).toBe(true);
    expect(body.db).toBe("up");
    expect(body.invoices).toBeUndefined();
    expect(query).toHaveBeenCalledWith("SELECT 1");
    expect(typeof body.telemetry).toBe("boolean");
  });

  it("says down with 503 when the database does not answer", async () => {
    query.mockRejectedValue(new Error("connect ECONNREFUSED"));
    const res = await GET();
    expect(res.status).toBe(503);
    const body: { ok: boolean; db: string } = await res.json();
    expect(body.ok).toBe(false);
    expect(body.db).toBe("down");
  });
});
