## Start here

A guardrail is a written rule that the factory checks on every change. This change adds seven of them. It also fixes the code that already broke some of them.

There are two kinds. A static guardrail is checked by reading the source code. Here a lint tool, ESLint, does the reading. A runtime guardrail is checked by using the running app, the way a visitor would.

Four of the seven are static. They are about queries that name the organisation, the session check in actions and routes, whole-cent money, and keeping Stripe and Resend inside `lib/`. Three are runtime. They are about invoices staying inside their organisation, payment notices from Stripe, and send and pay only from the right status.

An organisation is one customer company using Ledgerly. Every invoice belongs to one. Money is stored as whole cents, as integers, so there are no rounding errors.

The map of files is short.

- `.factory/guardrails/eslint/ledgerly-plugin.mjs` holds the four new lint rules.
- `eslint.config.mjs` switches those rules on for the right folders.
- `.factory/guardrails/guardrails.yaml`, `.factory/guardrails/GUARDRAILS.md` and `.factory/rules/ledgerly.yaml` describe the rules for the factory and for people.
- `lib/money.ts`, `lib/invoices.ts` and `lib/invoice-repo.ts` are the shared code that the app calls for money, invoice logic and the database.
- `app/invoices/actions.ts` and `app/api/webhooks/stripe/route.ts` are the two places where a request enters and changes an invoice.
- `app/dashboard/page.tsx` is a page that had a stray import.

A request enters either through a form on an invoice page, which calls a server action, or through Stripe calling the webhook. Both end in `lib/invoice-repo.ts`, which talks to the database.

## .factory/guardrails/eslint/ledgerly-plugin.mjs

This file is new. It is a small ESLint plugin named `ledgerly`. It holds one custom rule per static guardrail. Each rule walks the syntax tree of a file and reports a spot that breaks the rule.

`sql-names-org` looks at every string and template string. It decides the text is a query on org data when it contains FROM, JOIN, UPDATE or INTO followed by `invoices`, `customers`, `payments` or `email_log`. If that text does not contain `org_id`, it reports. A query inside a function named on the allow list is let through. A template string assigned straight to a variable is skipped, on the idea that the real query is checked where it is used.

`session-first` applies to files that start with the `"use server"` directive, and to `route.ts` files. In a server file, every exported function is checked. In a route file, only exported functions named like HTTP methods (GET, POST and so on) are checked. The first statement of each must contain a call to `requireUser` or `getServerSession`. A second check reports any `.get("...")` call whose argument mentions "org". That catches reading the organisation from form data.

`no-float-money` reports `parseFloat`, `.toFixed`, a multiplication by the literal 100 and a division by the literal 100. It only sees the literal number 100. A divisor held in a variable would not be caught.

`only-lib-talks-to-vendors` reports an import of `stripe` or `resend`, including their subpaths. It also reports reading `process.env.STRIPE_SECRET_KEY`, `RESEND_API_KEY` or `DATABASE_URL`.

All four rules were written to match the examples in the guardrail text. No lint output appears in the verifier's report, so these rules were not seen running in the evidence.

## eslint.config.mjs

This is the lint configuration. It imports the plugin and adds four blocks. Each block names the folders it applies to and the rule it turns on as an error.

The org rule covers `lib/` and `app/`. It skips test files. Its allow list is `recordPayment` and `GET`. The first is the payment webhook's database function, which has no signed-in person. The second is the health check's route handler, which counts rows. The comment beside the block explains both exceptions.

The session rule covers `app/**/actions.ts` and `app/**/route.ts`. It skips the health endpoint, the sign-in routes and the Stripe webhook. Those three are public by design.

The money rule covers `lib/`, `app/` and `components/`. It skips `lib/money.ts`, the one file allowed to convert, and test files.

The vendor rule covers `app/` and `components/` and skips test files. Because `lib/` is not in its scope, `lib/` stays free to call Stripe and Resend.

## .factory/guardrails/guardrails.yaml

This is the machine-readable list of guardrails. Seven entries are added, each with `origin: guardrail_finder`, which marks that a finder tool proposed them.

The four static entries name the lint rule that checks them and the config file. They each carry a bad example and a good example. The three runtime entries carry steps and must-be-true lines. The verifier follows those steps in the running app.

The runtime entries are `invoices-stay-inside-their-org`, `stripe-payment-notice-matches-invoice` and `invoice-sends-once-and-pays-only-when-sent`. The static ones are `sql-on-org-data-names-the-org`, `session-checked-before-anything-else`, `money-is-whole-cents` and `only-lib-talks-to-stripe-and-resend`.

The request described the vendor rule as also requiring new settings to appear in `.env.example`. The entry as written does not mention that, and no lint rule here checks it.

## .factory/guardrails/GUARDRAILS.md

This is the same list written for people. Anyone changing code is told to follow it. The file gains seven sections. Each has the rule, why it exists, where it applies, and the bad and good example, or the steps for runtime ones. It is the text the verifier and builder read, so it must match the YAML.

## .factory/rules/ledgerly.yaml

This file is new. It is a rule pack, which tells the factory's tooling how to run a linter and which rules belong to it. It names ESLint, how to detect its config, the commands to check and to fix, and a baseline file for known suppressions. Then it lists the four `ledgerly/...` rules, each with the concern and the bad and good example. Without it the factory would not know that the custom rules exist.

## lib/money.ts

This file holds the helpers for turning cents into text. It is the one place allowed to convert.

A new function, `plainAmount(cents)`, returns a plain decimal string such as "12.50". It throws if given a value that is not an integer. It splits the absolute value into whole units with `Math.floor(abs / 100)` and cents with `abs % 100`. It pads the cents to two digits. It puts a minus sign in front for negatives. Only integer arithmetic is used.

Inside this file the division by 100 stays, because the money rule skips it. The older `formatMoney` still divides by 100 for display.

## lib/invoices.ts

This file holds pure invoice logic: overdue, outstanding amounts, who may send or pay, and the CSV export. The export function `toCsv` used to build the amount column with `(inv.amountCents / 100).toFixed(2)`. That breaks the new money rule. It now calls `plainAmount(inv.amountCents)`.

For a normal whole-cent amount the text is meant to be the same. Only the way it is computed changed. This file is also covered by an existing proof that invoice numbers are never given out twice. The change here does not touch number handing-out, and the proof was not changed. The report does not show it being re-run.

## lib/invoice-repo.ts

This file is the database layer. Every other part of the app asks it for data. Two functions change.

`logEmail` records each invoice email in the `email_log` table. It used to take only an invoice id. A wrong id could therefore log an email against another organisation's invoice. It now takes `orgId` first. It inserts with `SELECT id, ... FROM invoices WHERE org_id = $1 AND id = $2`. If the invoice belongs to another organisation, the select returns nothing and no row is written.

`recordPayment` is called by the Stripe webhook after a checkout completes. It used to insert a payment and then set the invoice to paid, with no checks. It now takes a fourth argument, `currency`. The insert selects from `invoices` and only produces a row when the id matches, the status is `sent`, the invoice amount equals the paid amount, and the currencies match ignoring case. The existing conflict clause on the Stripe session id still makes a repeat notice add nothing.

The insert uses `RETURNING id`. If no row came back, the function returns and does nothing more. Only when a row was added does it run the update that sets the invoice to `paid`, and that update still requires status `sent`.

`recordPayment` does not filter by `org_id`. A comment says why. The webhook has no signed-in user, and the invoice id comes from the checkout the app itself created. This is the reviewed exception listed in the lint config.

## app/api/webhooks/stripe/route.ts

This is the route Stripe calls. It checks the signature of each notice and refuses a bad or missing one. For a `checkout.session.completed` event with an invoice reference and a total, it calls `recordPayment`.

The only change is that the call now also passes `session.currency`, or an empty string if Stripe sent none. An empty string cannot equal an invoice currency, so such a notice marks nothing paid. The signature handling is unchanged.

## app/invoices/actions.ts

This file holds the server actions for the invoice page. A server action is a function that runs on the server when a form is submitted. Each starts by calling `requireUser`, which returns the signed-in person and their organisation.

`sendInvoice` now passes `user.orgId` as the new first argument to `logEmail`. The order is the same as before: find the invoice for this organisation, mark it sent only if it is a draft, send the email, then log it. A second send fails at the draft check, before any email.

`payInvoice` gains one line. It first loads the invoice for the user's organisation. Then it throws `invoice <number> is not payable` unless `canPay(invoice)` is true. `canPay` already existed in `lib/invoices.ts`, and its unit test expects true for a sent invoice and false for a void one. So a draft or paid invoice no longer reaches Stripe checkout. An import of `canPay` was added.

Both actions throw rather than redirect on failure, so the person sees an error page.

## app/dashboard/page.tsx

This is the dashboard page. It had `import Stripe from "stripe"` which it never used. A page must not talk to Stripe, and the new vendor rule would flag it. The line is removed. Nothing else changes.

## Across files

For a payment, the order is: Stripe calls the webhook, the signature is checked, `recordPayment` runs the guarded insert, and only a successful insert leads to the update to paid.

For a send, the order is: session check, load invoice by organisation, mark sent, send email, log email by organisation.

No migration is added. No data shape changes. No new environment settings were added. The change does not touch `.env.example`.

## What was not tested

The verifier ran the three runtime guardrails in the running app, and all held. It created a second organisation. It saw the list and the CSV contain only the first organisation's rows. It saw a 404 for the other organisation's invoice. It saw that a forged hidden id on Send left the other invoice a draft with no email row. It sent signed notices and saw the exact-amount one mark an invoice paid once, and the repeat, short, wrong-currency, draft, bad-signature and missing-signature cases change nothing. It saw one email row after a send, and failures on a second send and on pay for draft and paid invoices.

Not shown: any run of ESLint, so the four static rules are untested in the evidence. Nothing shows them rejecting a bad example or accepting the current code. The Stripe checkout redirect for a sent invoice was not seen. Stripe rejected the sandbox's dummy key after the status check passed.

Also absent: a `.env.example` check, a check on database column types, and any entry in `baselines.json`. The change touches no tests.
