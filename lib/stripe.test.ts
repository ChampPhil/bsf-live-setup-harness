import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { verifyWebhookEvent } from "./stripe";

const SECRET = "whsec_test_secret";
const body = JSON.stringify({ id: "evt_1", object: "event", type: "checkout.session.completed", data: { object: {} } });

function sign(payload: string, secret: string): string {
  return new Stripe("sk_test_unused").webhooks.generateTestHeaderString({ payload, secret });
}

describe("verifyWebhookEvent", () => {
  beforeEach(() => {
    process.env.STRIPE_SECRET_KEY = "sk_test_unused";
    process.env.STRIPE_WEBHOOK_SECRET = SECRET;
  });
  afterEach(() => {
    delete process.env.STRIPE_WEBHOOK_SECRET;
  });

  it("returns the event when the signature matches", () => {
    expect(verifyWebhookEvent(body, sign(body, SECRET))?.id).toBe("evt_1");
  });

  it("returns null for a wrong signature, a missing signature or a missing secret", () => {
    expect(verifyWebhookEvent(body, sign(body, "whsec_other"))).toBeNull();
    expect(verifyWebhookEvent(body, null)).toBeNull();
    const signature = sign(body, SECRET);
    delete process.env.STRIPE_WEBHOOK_SECRET;
    expect(verifyWebhookEvent(body, signature)).toBeNull();
  });
});
