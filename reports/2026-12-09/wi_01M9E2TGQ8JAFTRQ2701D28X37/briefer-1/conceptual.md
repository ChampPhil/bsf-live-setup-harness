## The problem

Ledgerly is an invoicing app. Each customer company is an "organisation", and it must only ever see its own invoices.

Imagine a Stripe payment notice arrives for 5 dollars on an invoice that costs 50. The old code marked the invoice paid anyway. The customer still owed 45.

Another example: a person pressed pay on an invoice that was already paid. Nothing stopped it, so they could be charged twice.

Some code also wrote an email record using only an invoice id. A wrong id could touch another organisation's invoice.

Nothing automatic stopped a future change from repeating any of these mistakes.

## The idea

Think of a building with locked doors. The doors existed, but nobody checked that each new room had one.

This change adds an inspector for seven rules. Four rules are read by a program that scans the code. Three are checked by really using the running app.

It also fixes the places that already broke the rules, so the inspector starts out clean.

## How it works, step by step

1. Take the short payment. Stripe sends a notice to the payment webhook (the address Stripe calls after a payment, `app/api/webhooks/stripe/route.ts`).
2. The webhook now passes the currency too. It calls `recordPayment` in `lib/invoice-repo.ts`.
3. `recordPayment` inserts a payment only if the invoice is `sent` and the amount and currency match. If nothing is inserted, it stops. The invoice stays unpaid.
4. Now the double charge. `payInvoice` in `app/invoices/actions.ts` calls `canPay` (already in `lib/invoices.ts`) and throws unless the invoice is `sent`.
5. The email record. `logEmail` now takes the org id and inserts only when the invoice belongs to that org.
6. Money text. The CSV used `toFixed`, which works on floating-point numbers. A new `plainAmount` in `lib/money.ts` builds "12.50" with whole-number maths.
7. The scanner. `.factory/guardrails/eslint/ledgerly-plugin.mjs` defines four ESLint rules (ESLint is a tool that reads source code for rule breaks). `eslint.config.mjs` turns them on for the right folders.
8. The dashboard page imported `stripe` without using it. That import is gone, because pages may not touch Stripe.
9. `guardrails.yaml`, `GUARDRAILS.md` and `.factory/rules/ledgerly.yaml` record the seven rules, each marked as found by the guardrail finder.

## What we chose not to do

All seven proposals were built. None was left out.

The finder's "static" and "runtime" kinds were kept as given. Rules about code shape are lint rules. Rules about behaviour are checked by using the app.

The database column rule from the money guardrail is not automated. The text says reviewers check migrations.

The payment webhook stays outside the session rule, because Stripe has no login. It relies on its signature.

No baseline file was needed, since the code that broke the rules was fixed instead.

## What to watch for

The verifier ran three behaviour checks and they hold. They are the org-isolation, payment-notice and send-once checks.

One part is unproven. Pay on a sent invoice reached Stripe, which rejected the sandbox's fake key. So the redirect was not seen.

The four lint rules were not shown running in the verifier's evidence. They match text patterns, so they can miss unusual code, such as SQL built from pieces.

`recordPayment` and the health check's `GET` are on a reviewed exception list in `eslint.config.mjs`. Adding to that list should need a reason.

The invoice-number proof for `lib/invoices.ts` covers the number-claiming code. This change touched only the CSV function in that file, so the proof was not changed. Its re-run was not shown to me.

Anything that sends invoice emails must now pass an org id to `logEmail`.
