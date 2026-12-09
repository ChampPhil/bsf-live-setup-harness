## Start here

The app is a Next.js invoicing site backed by Postgres. Pages and server actions in `app/` call helpers in `lib/`. The helpers run SQL.

This change adds a guardrail layer. A guardrail is a rule written down so that a machine can check it. Three parts matter.

- `.factory/guardrails/guardrails.yaml` lists the rules. `GUARDRAILS.md` is the readable copy.
- `.factory/guardrails/eslint/ledgerly-plugin.mjs` holds four custom lint rules. `eslint.config.mjs` switches them on for the right folders. `.factory/rules/ledgerly.yaml` describes them to the factory.
- A few code fixes in `lib/` and `app/` make the existing code pass the new rules.

A payment enters at `app/api/webhooks/stripe/route.ts`, calls `recordPayment` in `lib/invoice-repo.ts`, and ends in the database. A send or pay click enters at `app/invoices/actions.ts`.

## .factory/guardrails/guardrails.yaml

This file lists every guardrail. Seven are added with `origin: guardrail_finder`.

Four are static: `sql-on-org-data-names-the-org` and three siblings for session-first, whole cents and vendor access. Each names a lint rule, such as `ledgerly/sql-names-org`, and gives a bad and a good example.

Three are runtime: `invoices-stay-inside-their-org`, the payment notice rule and the send-once rule. Each has steps a tester performs in the running app and a list of things that must be true.

## .factory/guardrails/GUARDRAILS.md

This is the readable guardrail list that builders must follow. The new entries repeat the rules, the reasons and the bad and good examples. It carries the same content as the yaml.

## .factory/guardrails/eslint/ledgerly-plugin.mjs

A new ESLint plugin with four rules.

- `sql-names-org` reads string and template literals. If one names `invoices`, `customers`, `payments` or `email_log` after FROM, JOIN, UPDATE or INTO but not `org_id`, it reports. It skips functions listed in its `allowFunctions` option. A template stored in a variable is skipped, because the full query is checked where it is used.
- `session-first` applies to files with `"use server"` and to `route.ts` handlers. The first statement of each exported function must contain a call to `requireUser` or `getServerSession`. It also reports `.get("...org...")` on form data.
- `no-float-money` reports `parseFloat`, `.toFixed`, and `* 100` or `/ 100`.
- `only-lib-talks-to-vendors` reports imports of `stripe` or `resend`, and reads of `STRIPE_SECRET_KEY`, `RESEND_API_KEY` or `DATABASE_URL` from `process.env`.

## .factory/rules/ledgerly.yaml

A rule pack that tells the factory about the four lint rules. It names ESLint as the tool, `npx eslint .` as the check, and gives each rule its reason and its bad and good examples. Without it the factory would not know the plugin exists.

## eslint.config.mjs

This imports the plugin and adds four blocks.

The org rule covers `lib/**/*.ts` and `app/**/*.{ts,tsx}`, skips tests, and allows `recordPayment` and `GET`. `GET` is the health check's count. The session rule covers actions and routes, except health, auth and the Stripe webhook. The money rule skips `lib/money.ts`. The vendor rule covers `app/` and `components/`.

## app/api/webhooks/stripe/route.ts

This is the web address Stripe calls after a checkout completes. It now passes `session.currency ?? ""` as a fourth argument to `recordPayment`. Before, only the id, session id and amount were passed. The currency is needed to compare with the invoice.

## lib/invoice-repo.ts

This file holds the SQL for invoices.

`recordPayment` now takes a fourth argument, `currency`. It runs a single insert that copies a row out of `invoices`. The insert only matches when four things are true. The id fits. The status is `sent`. The amount equals `amount_cents`. The two currencies match after lower-casing. A repeat notice hits `ON CONFLICT (stripe_session_id) DO NOTHING`, so it adds nothing. `RETURNING id` tells the function whether a row went in. If none did, it returns early. Otherwise it sets the invoice to `paid`. A comment records why this function has no `org_id`: the webhook has no signed-in user, and the invoice id comes from our own checkout.

Before this change, the insert ran first and the status update ran second, with no amount check. A short payment would still flip the invoice to paid.

`logEmail` now takes `orgId` first. It inserts into `email_log` by selecting from `invoices` where `org_id` and `id` both match. A wrong organisation inserts nothing.

## app/invoices/actions.ts

These are the server actions behind the Send and Pay buttons. `sendInvoice` now passes `user.orgId` to `logEmail`. `payInvoice` imports `canPay` and throws `invoice ... is not payable` unless the invoice is `sent`. It does this before `createCheckout`, so no Stripe session is made.

## lib/invoices.ts

This file holds invoice logic and the CSV export. `toCsv` used `(inv.amountCents / 100).toFixed(2)`. It now calls `plainAmount`. The output format is the same.

## lib/money.ts

This file is the one home for money conversion. The new `plainAmount(cents)` returns text such as `12.50`. It throws on a non-integer. It uses `Math.floor` and `%` on whole numbers, with a leading minus for negatives. It never divides by 100 in the flagged way.

## app/dashboard/page.tsx

The dashboard imported `Stripe` and never used it. The line is removed. Pages must not import Stripe, and the new vendor rule would flag it.

## Why the guards are built this way

Each fix follows one idea. Put the check inside the statement that changes data, so the check and the change cannot drift apart.

In `logEmail`, the `SELECT ... WHERE org_id = $1 AND id = $2` yields zero rows for a foreign invoice. An insert from zero rows writes nothing. No separate lookup is needed, and no gap exists between the lookup and the write.

In `recordPayment`, the same trick covers status, amount and currency. The database decides in one step.

In `payInvoice`, the check is in application code. It uses `canPay`, which already existed in `lib/invoices.ts` and returns true only for `sent`. Using the existing helper keeps one definition of "payable".

## How the lint rules read code

ESLint turns each file into a tree of nodes. A rule is a set of small functions, each called for one kind of node.

`sql-names-org` listens for string literals and template literals. It joins the pieces of a template into one text and tests it against two patterns. One finds a table name after FROM, JOIN, UPDATE or INTO. The other finds the word `org_id`. A hit on the first and a miss on the second is a report. It then walks up the tree to find the enclosing function names. If one is on the allow list, the report is dropped.

`session-first` finds exported functions. In a `"use server"` file, every export counts. In a `route.ts` file, only functions named like HTTP methods count. It looks at the first statement and walks inside it for a call to `requireUser` or `getServerSession`. An arrow function with no block body is reported at once, because it has no first statement to inspect.

`no-float-money` listens for calls and for binary expressions. A binary expression is something like `a * b`. It reports when one side is the literal 100.

`only-lib-talks-to-vendors` listens for imports and for member reads. It matches `process.env.NAME` and `process.env["NAME"]` against three secret names.

All four are ordinary pattern matches. They do not follow values through variables. A query text built from pieces in another file, or a hundred held in a constant, would pass.

## A worked example: a short payment

Invoice 7 is `sent` and costs 5000 cents in `usd`. Stripe sends a signed notice for 3000 cents.

The route verifies the signature. It then reads `client_reference_id` as the invoice id and `amount_total` as 3000. It passes `session.currency`, which is `usd`.

In `recordPayment`, the insert selects from `invoices` where `amount_cents = 3000`. Invoice 7 has 5000, so zero rows match. Nothing is inserted, `rows.length` is 0, and the function returns. The invoice stays `sent`.

The route still answers `{ received: true }` with status 200. Stripe is told the notice arrived, so it stops retrying. The shortfall is simply not recorded as a payment.

With the exact 5000 cents, one row matches and goes in. Then `UPDATE invoices SET status = 'paid' WHERE id = $1 AND status = 'sent'` runs. The verifier saw this exact path for invoice 7.

## How the config files fit together

`guardrails.yaml` is the list the factory reads to decide what to check. For a static rule it names a tool and a rule id. The factory then runs `npx eslint .`, as set in `ledgerly.yaml`.

`ledgerly.yaml` says how to install, run and fix ESLint, and lists each custom rule with its reason. `eslint.config.mjs` is the file ESLint itself reads. It decides which rule applies to which folder.

If one of the three disagrees with the others, the factory's static gate reports it. The gate checks that the guardrail list and the checkers' own rules agree.

## What cuts across files

Order for a payment: signature check, then `recordPayment`'s guarded insert, then the status update. Order for send: look up the invoice by org, mark sent only if draft, send the email, log it.

No tables or columns change. No new environment setting is added. A failed send or pay throws, so a person sees an error page.

## What was not tested

The verifier drove the running app and reported these as holding, with a seeded second organisation.

- Org isolation: the list and CSV showed only organisation 1 rows. Invoice 8 gave a 404. Forged send and pay for other-org ids failed and changed nothing. Pictures show the list and the 404.
- Payment notices: an exact amount paid invoice 7 once. A repeat gave 200 and no change. Short, wrong-currency and draft notices changed nothing. Bad and missing signatures gave 400. No picture exists; this was seen through requests.
- Send once: draft 4 became sent with one email row. A second send and a send of paid invoice 2 failed with a 500 and added no row.
- Pay: a draft and a paid invoice were refused. A sent invoice reached Stripe, which failed only on the placeholder key. The checkout redirect was never seen.

The static rules were reported to pass because `npx eslint .` exits clean. No run on a deliberately bad example was shown. The `.env.example` check and the integer money columns have no automatic check. No tests were added or changed. The existing proof for `lib/invoices.ts` (invoice numbers never repeat) was not touched; the edit to that file only swaps the CSV amount helper.
