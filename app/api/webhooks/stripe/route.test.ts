import { beforeEach, describe, expect, it, vi } from "vitest";

const constructEvent = vi.fn();
const recordPayment = vi.fn();

vi.mock("@/lib/stripe", () => ({ stripe: () => ({ webhooks: { constructEvent } }) }));
vi.mock("@/lib/invoice-repo", () => ({ recordPayment }));

const { POST } = await import("./route");

const SECRET = "whsec_test_secret";
const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

function req(signature: string | null): Request {
  const headers: Record<string, string> = {};
  if (signature) headers["stripe-signature"] = signature;
  return new Request("http://localhost/api/webhooks/stripe", { method: "POST", body: "{}", headers });
}

beforeEach(() => {
  constructEvent.mockReset();
  recordPayment.mockReset();
  warn.mockClear();
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", SECRET);
});

describe("POST /api/webhooks/stripe", () => {
  it("logs the event id once, before recording the payment", async () => {
    constructEvent.mockReturnValue({
      id: "evt_123",
      type: "checkout.session.completed",
      data: { object: { id: "cs_1", client_reference_id: "5", amount_total: 4200, currency: "usd", customer_email: "a@n.test" } },
    });
    const res = await POST(req("sig"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true });
    expect(warn).toHaveBeenCalledTimes(1);
    const line = String(warn.mock.calls[0]?.[0]);
    expect(line).toContain("evt_123");
    expect(line).not.toContain("4200");
    expect(line).not.toContain("a@n.test");
    expect(line).not.toContain(SECRET);
    expect(warn.mock.invocationCallOrder[0]).toBeLessThan(recordPayment.mock.invocationCallOrder[0] as number);
    expect(recordPayment).toHaveBeenCalledWith(5, "cs_1", 4200, "usd");
  });

  it("logs once and records nothing for another event type", async () => {
    constructEvent.mockReturnValue({ id: "evt_9", type: "payment_intent.created", data: { object: {} } });
    const res = await POST(req("sig"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(recordPayment).not.toHaveBeenCalled();
  });

  it("rejects a bad signature without logging", async () => {
    constructEvent.mockImplementation(() => {
      throw new Error("nope");
    });
    const res = await POST(req("bad"));
    expect(res.status).toBe(400);
    expect(await res.text()).toBe("bad signature");
    expect(warn).not.toHaveBeenCalled();
    expect(recordPayment).not.toHaveBeenCalled();
  });

  it("rejects a missing signature without logging", async () => {
    const res = await POST(req(null));
    expect(res.status).toBe(400);
    expect(await res.text()).toBe("missing signature");
    expect(warn).not.toHaveBeenCalled();
    expect(constructEvent).not.toHaveBeenCalled();
  });
});
