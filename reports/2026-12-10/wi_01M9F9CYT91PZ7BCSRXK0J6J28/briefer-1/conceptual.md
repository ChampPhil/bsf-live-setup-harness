## The problem

Ledgerly lets a customer pay an invoice through Stripe, a payment company. When a payment finishes, Stripe sends the app a short message called a notice. The app uses it to mark the invoice paid.

Picture a person asking, "Did Stripe tell us about this payment?" Today the app leaves no trace when a notice arrives. If an invoice stays unpaid, nobody can tell whether the notice never came or came and was ignored.

## The idea

Think of a front-desk visitor book. When a genuine delivery arrives, the desk writes down its reference number. It writes nothing else about it. Fake deliveries turned away at the door are not written down.

The change adds that one line to the book. Nothing else about the desk's work changes.

## How it works, step by step

Take one example: Stripe sends a notice with the id `evt_ok1` for a sent invoice.

1. The notice reaches the handler for payment notices (`app/api/webhooks/stripe/route.ts`).
2. The handler checks that a signature header is present. A signature is a code that proves the notice truly came from Stripe. If it is missing, the handler answers 400 "missing signature" and stops.
3. The handler asks Stripe's library to verify the signature. If that fails, it answers 400 "bad signature" and stops. Nothing is logged for either rejection.
4. New: the handler writes one warning line to the server log: `stripe webhook received evt_ok1`. It uses a warning because the repository's lint rule allows only warnings and errors, not plain logs.
5. The handler then does what it always did. For a `checkout.session.completed` notice it records the payment. For any other type it does nothing.
6. It answers 200 with `{"received":true}`, as before.

The line holds only the label and the event id. It carries no amount, email or secret.

## What we chose not to do

We did not log rejected notices. They are not genuine, and logging them would let anyone fill the log.

We did not log the whole notice. It holds customer email and amounts, which do not belong in logs.

We did not add a logging library or change the lint rule. A single `console.warn` already passes it.

We did not move the log above the signature check. The check must run first so the log only records real notices.

## What to watch for

The log line is now relied on by anyone reading logs, so keep the id in it. A future change must not add amounts, emails or the secret to it.

Keep the line after verification. Moving it earlier would record forged notices.

The money rules are untouched. A notice still marks an invoice paid only when the invoice is sent and the amount and currency match. The verifier saw exact, repeated, short-amount, draft, other-type, bad and missing-signature cases behave correctly. It did not send a wrong-currency notice. This diff does not touch that code.
