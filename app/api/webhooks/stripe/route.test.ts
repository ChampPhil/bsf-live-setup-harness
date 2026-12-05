import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const recordPayment = vi.fn();
const constructEvent = vi.fn();
vi.mock("@/lib/invoice-repo", () => ({ recordPayment }));
vi.mock("@/lib/stripe", () => ({ stripe: () => ({ webhooks: { constructEvent } }) }));

const { POST } = await import("./route");

const req = (sig: string | null) =>
  new Request("http://x.test/hook", { method: "POST", body: "{}", headers: sig ? { "stripe-signature": sig } : {} });

beforeEach(() => {
  recordPayment.mockReset();
  constructEvent.mockReset();
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");
});
afterEach(() => vi.unstubAllEnvs());

describe("POST /api/webhooks/stripe", () => {
  it("rejects a request without a signature", async () => {
    expect((await POST(req(null))).status).toBe(400);
    expect(recordPayment).not.toHaveBeenCalled();
  });

  it("rejects a bad signature before writing", async () => {
    constructEvent.mockImplementation(() => {
      throw new Error("bad");
    });
    expect((await POST(req("s"))).status).toBe(400);
    expect(recordPayment).not.toHaveBeenCalled();
  });

  it("records a completed checkout", async () => {
    constructEvent.mockReturnValue({
      type: "checkout.session.completed",
      data: { object: { id: "cs_1", client_reference_id: "5", amount_total: 1000 } },
    });
    expect((await POST(req("s"))).status).toBe(200);
    expect(recordPayment).toHaveBeenCalledWith(5, "cs_1", 1000);
  });
});
