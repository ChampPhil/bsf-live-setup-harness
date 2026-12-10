## The problem

Stripe is the service that takes card payments. When a customer pays, Stripe sends the app a message called a payment notice. Each notice has a unique id, a short code that names that one message.

Suppose a customer says "I paid but my invoice is still open". A support person looks in Stripe's dashboard and finds the notice. Then they look at the app's server log. The app wrote nothing about that notice. They cannot tell whether it ever arrived, or whether the fault lies in Stripe, the network or the app. They end up guessing, and the customer waits longer.

## The idea

Think of a mailroom clerk who signs a ledger for each genuine parcel. The ledger holds only the parcel's tracking number. Forged parcels are refused at the door and never signed for.

The app now does the same. The ledger is the server log, the tracking number is the notice id, and the door check is the signature check. Once a notice proves it really came from Stripe, the app writes its id to the log. Then it carries on exactly as before.

## How it works, step by step

1. Stripe sends a notice to the app's payment-notice address (`/api/webhooks/stripe`).
2. The handler checks that a signature header is present. If not, it replies 400 "missing signature". Nothing is logged.
3. The handler asks Stripe's library to check the signature (`constructEvent`). If the check fails, it replies 400 "bad signature". Nothing is logged.
4. New: the handler writes one warning line, `stripe webhook received <event id>`, with `console.warn`. It uses the warning level because the repository's lint rule only allows warn and error.
5. As before, if the notice is a completed checkout, the handler records the payment. Other types are ignored.
6. The handler replies 200 `{"received":true}`.

The line holds only the id. It has no amount, email or secret.

## What we chose not to do

We did not log the whole notice. It carries amounts and emails, which should stay out of logs.

We did not log rejected notices. A forged notice's id means nothing and would only add noise.

We did not change the lint rule. `console.warn` already passes it.

## What to watch for

- Every verified notice now logs, so log volume grows with payment traffic.
- A future change must keep the line free of personal or money data.
- The line must stay after the signature check. Moving it earlier would log forged ids.
- The verifier saw the log lines in the running app. The new unit tests were not run by the verifier; the verifier says only that the gates ran them.
