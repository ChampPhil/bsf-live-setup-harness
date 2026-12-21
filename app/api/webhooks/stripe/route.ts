import { recordPayment } from "@/lib/invoice-repo";
import { verifyWebhookEvent } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Stripe calls this when a checkout completes. The signature is checked before anything is written. */
export async function POST(request: Request): Promise<Response> {
  const event = verifyWebhookEvent(await request.text(), request.headers.get("stripe-signature"));
  if (event === null) return new Response("bad signature", { status: 400 });
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.client_reference_id && session.amount_total !== null) {
      await recordPayment(Number(session.client_reference_id), session.id, session.amount_total, session.currency ?? "");
    }
  }
  return Response.json({ received: true });
}
