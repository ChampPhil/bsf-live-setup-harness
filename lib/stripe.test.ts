import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { verifyWebhookEvent } from "./stripe";

const SECRET = "whsec_test_secret";
const PAYLOAD = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed", data: { object: {} } });

function sign(payload: string, secret: string): string {
  return new Stripe("sk_test_unused").webhooks.generateTestHeaderString({ payload, secret });
}

describe("verifyWebhookEvent", () => {
  const saved = { secret: process.env.STRIPE_WEBHOOK_SECRET, key: process.env.STRIPE_SECRET_KEY };
  beforeEach(() => {
    process.env.STRIPE_WEBHOOK_SECRET = SECRET;
    process.env.STRIPE_SECRET_KEY = "sk_test_placeholder";
  });
  afterEach(() => {
    process.env.STRIPE_WEBHOOK_SECRET = saved.secret;
    process.env.STRIPE_SECRET_KEY = saved.key;
  });

  it("accepts an event signed with the webhook secret", () => {
    const result = verifyWebhookEvent(PAYLOAD, sign(PAYLOAD, SECRET));
    expect(result.ok && result.event.id).toBe("evt_1");
  });

  it("rejects a missing signature or a missing secret", () => {
    expect(verifyWebhookEvent(PAYLOAD, null)).toEqual({ ok: false, reason: "missing signature" });
    delete process.env.STRIPE_WEBHOOK_SECRET;
    expect(verifyWebhookEvent(PAYLOAD, sign(PAYLOAD, SECRET))).toEqual({ ok: false, reason: "missing signature" });
  });

  it("rejects a wrong signature or a tampered payload", () => {
    expect(verifyWebhookEvent(PAYLOAD, sign(PAYLOAD, "whsec_other"))).toEqual({ ok: false, reason: "bad signature" });
    expect(verifyWebhookEvent(PAYLOAD.replace("evt_1", "evt_2"), sign(PAYLOAD, SECRET))).toEqual({ ok: false, reason: "bad signature" });
  });
});
