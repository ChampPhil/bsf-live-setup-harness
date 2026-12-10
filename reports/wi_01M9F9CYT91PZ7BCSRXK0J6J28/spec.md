# [Feature] Log the payment event id when a payment notice arrives

## plan

In app/api/webhooks/stripe/route.ts POST, add one console.warn(`stripe webhook received ${event.id}`) right after constructEvent succeeds, before the event.type check. Before: no log; after: one labelled warning per verified notice, none for rejected ones. Replies, recordPayment and the lint rule are unchanged; a new sibling route.test.ts proves it.

## files

- app/api/webhooks/stripe/route.ts
- app/api/webhooks/stripe/route.test.ts

## feature folders

- app/api/webhooks/stripe

## acceptance checks

- With the app running (STRIPE_WEBHOOK_SECRET=whsec_sandbox_local), POST a checkout.session.completed notice signed with that secret for a sent invoice with its exact amount and currency to /api/webhooks/stripe: the reply is 200 with body {"received":true} and the invoice becomes paid once.
- POST the same signed notice again: the reply is 200 with {"received":true} and the invoice and its payment rows are unchanged.
- POST validly signed notices with a smaller amount, a different currency, and for a draft invoice: each replies 200 {"received":true} and those invoices keep their status with no payment row.
- POST a validly signed notice of another type (e.g. payment_intent.created): the reply is 200 {"received":true} and no invoice changes.
- POST a notice with a bad stripe-signature header: the reply is 400 with body 'bad signature' and nothing changes; POST one with no stripe-signature header: the reply is 400 with body 'missing signature' and nothing changes.
- Run npm test: app/api/webhooks/stripe/route.test.ts passes, showing exactly one console.warn call containing the event id (and no amount, email or secret) for a valid notice, no console.warn for bad or missing signatures, and unchanged replies and recordPayment calls.
- Run npm run lint and npm run typecheck: both pass, and eslint.config.mjs still has no-console with allow [warn, error].

## ui change

false

## tests added

- app/api/webhooks/stripe/route.test.ts: mocks @/lib/stripe (stripe() returning { webhooks: { constructEvent } }) and @/lib/invoice-repo (recordPayment), stubs STRIPE_WEBHOOK_SECRET with vi.stubEnv, spies on console.warn. Cases: valid checkout.session.completed -> console.warn called once with a string containing the event id and not the amount/email/secret, called before recordPayment (invocationCallOrder), recordPayment called with (invoiceId, session.id, amount_total, currency), reply 200 {received:true}; valid other event type -> one warn, recordPayment not called, 200; constructEvent throws -> 400 'bad signature', no warn, no recordPayment; missing stripe-signature header -> 400 'missing signature', no warn, constructEvent not called.

## research

- `{"claim":"The webhook POST checks secret/signature (400 'missing signature'), calls stripe().webhooks.constructEvent in try/catch (400 'bad signature'), then branches on event.type and calls recordPayment; it returns Response.json({received:true}). The log line goes between the try/catch and the event.type check.","source":"app/api/webhooks/stripe/route.ts"}`
- `{"claim":"This is the only place in app code that receives Stripe notices (only file referencing constructEvent or webhooks/stripe).","source":"ran: grep -rn \"constructEvent\\|webhooks/stripe\" --include=*.ts --include=*.tsx -l . | grep -v node_modules"}`
- `{"claim":"ESLint no-console allows only warn and error, so console.warn passes lint without touching the config (a guardrail path).","source":"eslint.config.mjs:11"}`
- `{"claim":"Route tests sit beside the route, mock modules with vi.mock before a top-level await import('./route'), and reset mocks in beforeEach.","source":"app/invoices/export/route.test.ts"}`
- `{"claim":"The Stripe client is obtained via stripe() from lib/stripe.ts, so the test mocks @/lib/stripe; the route keeps going through lib/ (vendor-in-lib guardrail).","source":"lib/stripe.ts"}`
- `{"claim":"Vitest picks up **/*.test.ts with node environment and the @ alias at the repo root.","source":"vitest.config.ts"}`
- `{"claim":"The sandbox sets STRIPE_WEBHOOK_SECRET=whsec_sandbox_local so the verifier can post locally signed notices to the running app; server log output is not assured to be readable, so the log line is proven by the unit test.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"product_work may change code and tests; route.ts and a new *.test.ts are neither protected nor guardrail paths, so there is no conflict.","source":".factory/definition/policy.yaml"}`
- `{"claim":"The guardrail 'A payment notice only marks the right invoice paid for the right amount' covers this webhook and must still hold; no formal proof covers this file.","source":".factory/guardrails/GUARDRAILS.md:162"}`
