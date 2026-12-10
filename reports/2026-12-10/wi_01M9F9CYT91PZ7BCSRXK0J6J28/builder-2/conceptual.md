## The problem

A customer pays an invoice. Stripe, the company that handles card payments, then sends Ledgerly a short message to say so. Today that message arrives and is handled without leaving any trace. Suppose a customer writes in to say they paid but the invoice still shows as unpaid. The person helping them has no record on the server that Stripe's message ever arrived. They cannot match anything on the server against Stripe's own dashboard, where each message has an id. They have to guess.

## The idea

Think of a mail room that stamps a line in a logbook for each genuine delivery, as the parcel comes through the door. The stamp holds only the parcel's number. Nothing about the contents. If a parcel is later said to be lost, you look in the logbook: either the number is there or it is not. Fake parcels, which fail inspection at the door, are turned away and not written down.

## How it works, step by step

1. Stripe sends a payment notice to the address `/api/webhooks/stripe`. The code that answers is the `POST` function in `app/api/webhooks/stripe/route.ts`.
2. The function checks the notice carries a signature (a code only Stripe and Ledgerly can compute). With none, it answers "missing signature". No log is written.
3. It checks the signature is correct. If not, it answers "bad signature". No log is written.
4. The notice is now known to be genuine. This is the new step: the server writes one line, `stripe webhook received` followed by the notice's id, to its log.
5. The function carries on exactly as before. For a completed checkout it marks the right invoice paid, but only for the right amount and currency. For any other kind of notice it does nothing more.
6. It answers Stripe "received". Stripe's replies and the invoice results are the same as before.

A new test file, `route.test.ts`, checks each of these points, including that the log line comes before the payment is recorded.

## What we chose not to do

We did not log rejected notices. Anyone on the internet can send those, so logging them would let strangers fill the log. We did not log other steps, such as "payment recorded" or "ignored event type"; the request asked for one line on arrival. We did not put the amount, the customer's email or the secret in the line, since the id is enough to look the notice up at Stripe. We did not touch the lint rule that restricts logging. It already allows warnings, so the line uses `console.warn`.

## What to watch for

The line is written as a warning because that is what the project's lint rule permits. A reader may find it odd that a normal event is logged as a warning. If the team later wants a proper logger, this is the line to move. The log's contents are now something people may rely on when helping customers, so keep the label text stable. Any future change to this handler must keep the log after the signature check, so forged requests stay out of the log, and must keep secrets and personal data out of it. The payment rules (right invoice, right amount, right currency, paid once) are unchanged and must stay so.
