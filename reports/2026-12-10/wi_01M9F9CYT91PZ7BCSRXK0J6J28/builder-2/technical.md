## Start here

Ledgerly is an invoicing app. When a customer pays an invoice through Stripe (the payment provider), Stripe sends the app a small message called a webhook, or "payment notice". One route receives these notices: `app/api/webhooks/stripe/route.ts`. It checks that the notice really came from Stripe, then, for a completed checkout, asks `recordPayment` (in `lib/invoice-repo.ts`) to mark the invoice paid. Stripe's own client is reached through `stripe()` in `lib/stripe.ts`, never directly from the route.

This change adds one log line to that route and a test file beside it. A notice enters at `POST` in the route and ends as a short reply to Stripe. The log line is written in the middle, after the notice is proven genuine and before anything is decided about it.

- `app/api/webhooks/stripe/route.ts`: the handler. One line added.
- `app/api/webhooks/stripe/route.test.ts`: new tests for the handler.

## app/api/webhooks/stripe/route.ts

This file holds the `POST` function that Stripe calls. Before the change it did four things in order. It read the `stripe-signature` header and the webhook secret (`STRIPE_WEBHOOK_SECRET`) and replied 400 "missing signature" if either was absent. It then called `stripe().webhooks.constructEvent` inside a try/catch, which verifies the signature and parses the body into an event; a failure replied 400 "bad signature". It then looked at `event.type`. For `checkout.session.completed` with an invoice reference and an amount, it called `recordPayment(invoiceId, session.id, amount_total, currency)`. Finally it returned `Response.json({ received: true })`.

Now there is one more statement, directly after the try/catch and before the `event.type` check: `console.warn(\`stripe webhook received ${event.id}\`)`. The text is a fixed label plus the event's id (for example `evt_...`). It does not include the amount, the customer's email or the secret.

Why `console.warn`: the lint rule `no-console` in `eslint.config.mjs` allows only `warn` and `error`. Using `warn` means the rule did not have to change.

Why that position: placing it after the try/catch means only notices that passed the signature check are logged. A forged or malformed request returns earlier and leaves no line, so an outsider cannot fill the log. Placing it before the type check means every genuine notice is logged, including types the handler ignores. The request said "before it does anything else", and this is the first point where an event id exists.

Nothing else changed: the same replies, the same `recordPayment` call and arguments, the same branches.

## app/api/webhooks/stripe/route.test.ts

New file, beside the route as the repository's other route tests are (for example `app/invoices/export/route.test.ts`). It mocks `@/lib/stripe` so `stripe()` returns an object with a fake `constructEvent`, and mocks `@/lib/invoice-repo` so `recordPayment` is a spy. It sets the secret with `vi.stubEnv` and spies on `console.warn`. Mocks reset before each test. The route is loaded with a top-level `await import("./route")` after the mocks are declared.

Case one is a valid completed checkout. It logs exactly once. The text contains the event id and not the amount, email or secret. The log happens before `recordPayment` (checked with `invocationCallOrder`). `recordPayment` gets the same four arguments. The reply is 200 `{received:true}`. A valid event of another type logs once, does not call `recordPayment`, and replies 200. When `constructEvent` throws, the reply is 400 "bad signature" with no log and no payment. A missing header gives 400 "missing signature", no log, and `constructEvent` is never called.

## Across files

Order of events for a genuine payment: header and secret check, signature check, log line, type check, `recordPayment`, reply. No data is added, changed or removed, and no setting is new. The log goes to the server's standard error stream, wherever the host collects it.

## Checked on the running app

I sent three requests to the running app. A correctly signed `payment_intent.created` notice (signed with the sandbox secret `whsec_sandbox_local`) got 200 `{"received":true}`. A notice with a wrong signature got 400 "bad signature". A request with no header got 400 "missing signature". The app log then held exactly one line, `stripe webhook received evt_builder_proof_1`, from the first request. `npm test` (24 tests), `npm run lint` and `npm run typecheck` pass.

## What was not tested

I did not send a completed-checkout notice for a real sent invoice to the running app. So I did not watch an invoice become paid. I also did not try a repeat notice, a short amount, a different currency or a draft invoice. That code is untouched and the unit test checks that `recordPayment` is called with the same arguments. I did not check where a production host collects its logs.
