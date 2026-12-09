## Start here

A request enters at a page, a server action or a route. Each one should check who is signed in, then call a function in `lib/` that queries the database with the org id.

The Stripe webhook is the exception. Stripe calls it with no login, so it checks a signature and then calls `recordPayment`.

Open these first. `lib/invoice-repo.ts` holds the queries. `app/invoices/actions.ts` holds send and pay. `.factory/guardrails/eslint/ledgerly-plugin.mjs` holds the new lint rules. `eslint.config.mjs` says where they apply.

The new rules live in the guardrail files. The code edits remove what already broke them.

## .factory/guardrails/guardrails.yaml

This file lists every guardrail the factory enforces. It gains seven entries, all with `origin: guardrail_finder`.

Four are `static`: `sql-on-org-data-names-the-org`, `session-checked-before-anything-else`, `money-is-whole-cents`, `only-lib-talks-to-stripe-and-resend`. Each names an ESLint rule and a bad and good example.

Three are `runtime`, with steps and "must be true" lines for the verifier: `invoices-stay-inside-their-org`, `stripe-payment-notice-matches-invoice`, and the send-once rule.

## .factory/guardrails/GUARDRAILS.md

This is the human-readable copy that builders and reviewers read. It adds the same seven rules with the reason, scope and examples. It is the file the factory shows to every future change.

## .factory/rules/ledgerly.yaml

A rule pack tells the factory how to run ESLint and which rules exist. This one is new. It lists the four `ledgerly/...` rules as errors with bad and good samples. It says the check command is `npx eslint .`.

## .factory/guardrails/eslint/ledgerly-plugin.mjs

This new file is a small ESLint plugin with four rules.

`sql-names-org` reads string and template literals. If one names invoices, customers, payments or email_log after FROM, JOIN, UPDATE or INTO, it must also contain `org_id`. It skips functions on an allow list. A template literal assigned to a variable is skipped, as it is checked where it is used.

`session-first` runs on `'use server'` files and route files. Each exported function, or HTTP-method handler, must have `requireUser` or `getServerSession` in its first statement. It also reports `.get("...org...")` on form data.

`no-float-money` reports `parseFloat`, `toFixed`, and `* 100` or `/ 100`.

`only-lib-talks-to-vendors` reports imports of `stripe` or `resend`, and reads of `STRIPE_SECRET_KEY`, `RESEND_API_KEY` or `DATABASE_URL` from `process.env`.

## eslint.config.mjs

This file decides which rules run where. It imports the plugin and adds four blocks.

The SQL rule covers `lib/` and `app/` and allows `recordPayment` and `GET` (the health check). The session rule covers `actions.ts` and `route.ts`, except health, auth and the Stripe webhook. The money rule skips `lib/money.ts`. The vendor rule covers `app/` and `components/`. Test files are ignored.

## app/api/webhooks/stripe/route.ts

This is the endpoint Stripe calls after checkout. It used to pass the invoice id, session id and amount. It now also passes `session.currency` (empty string if missing) so `recordPayment` can compare it.

## lib/invoice-repo.ts

This file holds the database queries.

`recordPayment` took three values and inserted a payment, then marked the invoice paid. Now it takes a currency too. The insert is `INSERT ... SELECT` from `invoices` with `status = 'sent'`, equal `amount_cents` and equal lowercased currency. `ON CONFLICT DO NOTHING RETURNING id` returns a row only for a new payment. If there is no row it returns, so a replay, short amount, wrong currency or draft changes nothing. Otherwise it sets the invoice to paid. A comment records the org_id exception.

`logEmail` took only an invoice id. Now `orgId` comes first. The insert selects from `invoices WHERE org_id AND id`, so a foreign invoice id logs nothing.

## app/invoices/actions.ts

This file holds the send and pay server actions. A server action runs on the server. The browser calls it when a form is submitted.

`sendInvoice` loads the invoice for the signed-in org. It calls `markSent`, which only succeeds for a draft. It then sends the email and calls `logEmail`. The new first argument to `logEmail` is `user.orgId`.

`payInvoice` loads the invoice the same way. Before this change it went straight to `createCheckout`. Now it calls `canPay(invoice)` first. If the invoice is not `sent`, it throws "is not payable". A draft was never sent to the customer, so charging it makes no sense. A paid invoice would be charged twice.

The throw shows up as an error in the app log. The person sees the error page, not a Stripe redirect.

## lib/invoices.ts

This holds invoice rules and the CSV export. `toCsv` used `(amountCents / 100).toFixed(2)`. It now calls `plainAmount`. `canPay` already existed and is now used.

## lib/money.ts

This is the one place allowed to convert cents. It gains `plainAmount(cents)`. It throws for non-integers. It returns an optional minus sign, whole part from `Math.floor(abs / 100)`, and two cent digits padded from `abs % 100`.

## app/dashboard/page.tsx

The dashboard page imported `Stripe` and never used it. The import is removed, since pages must not import Stripe.

## How the three runtime checks were exercised

The verifier started the app with its database. It created a second organisation with its own draft and sent invoices. It signed in as the first organisation, called Acme.

For org isolation it opened the list and the CSV link. Only Acme rows appeared. It opened invoice 101, which belongs to the other organisation, and got a 404 page. It then forged the hidden id field on the Send form to 101. The invoice stayed a draft and no email log row appeared. This works because `getInvoice` and `markSent` already filter by the session's org. The new rule keeps it that way.

For the payment notice it signed notices with the test webhook secret. The exact notice made one invoice paid and added one payment row. The same notice again returned 200 and changed nothing. A short amount, a euro currency and a draft invoice each kept their status and got no payment row. A bad signature and a missing one returned 400.

For send and pay it pressed Send on a draft and saw status sent and one email log row. A second send failed, and so did sending a paid invoice. The count stayed at one. Pay on a draft and on a paid invoice failed with "not payable". Pay on a sent invoice passed the check, then Stripe refused the dummy key.

## Why the checks are shaped this way

The SQL rule reads text, not types. It looks for table names after SQL keywords in string literals. That is cheap and catches the common slip of leaving out `org_id`. It cannot follow a query that is assembled from several variables. The allow list keeps the exceptions few and visible.

The session rule looks only at the first statement of each exported function. That is strict on purpose. If the check comes second, input may be read before the user is known. The rule also flags form fields whose name contains "org", because a hidden field can be forged by the person sending the form.

The money rule bans the literal 100 in multiplication and division. It will not catch other ways to make floats, such as dividing by a variable. It is a guard against the usual mistake, not a proof.

The vendor rule bans imports and secret reads outside `lib/`. The rule only covers `app/` and `components/`. Test files are ignored so tests can set up their own data.

## Reading the plugin in more detail

The helper `literalText` turns a string or template literal into plain text. For a template with parts, it joins the fixed pieces with spaces. Anything else gives null and is ignored.

The helper `enclosingFunctionNames` walks up from a node and collects the names of function declarations around it. The SQL rule uses it to honour the allow list. That is why `recordPayment` and `GET` are named in `eslint.config.mjs` and not in the plugin.

In `session-first`, the check `hasSessionCall` walks the first statement's syntax tree. It looks for a call to `requireUser` or `getServerSession` anywhere inside that statement. So `const user = await requireUser();` passes. A first line that reads `form.get("id")` fails.

The same rule decides what counts as a route handler. A file named `route.ts` is a route file. Only exports named GET, POST, PUT, PATCH, DELETE, HEAD or OPTIONS are checked there. Other exports are left alone.

In a `'use server'` file, every exported function is checked. Arrow functions assigned to an exported constant are checked too. A function with an expression body, such as `() => x`, is reported because it has no first statement.

## What the existing code looked like against the rules

`app/invoices/actions.ts` already called `requireUser` first in both actions. `app/api/export/route.ts` did the same by hand. So no change was needed there for the session rule.

The Stripe import on the dashboard page and the `toFixed` in the CSV code were the two direct breaks of the vendor and money rules. Both are fixed in this change.

The two queries that took only an invoice id were `logEmail` and `recordPayment`. `logEmail` now takes the org. `recordPayment` cannot, so it is on the allow list. It is protected by the status, amount and currency checks.

No baseline file was added. A baseline would have recorded known breaks and let them stay. Here the breaks were fixed instead.

## Order of events for one send

The person presses Send on a draft. The form posts the invoice id. `sendInvoice` runs `requireUser`, then `getInvoice`, then `markSent`. Only then is the email sent and logged. If the invoice was already sent, `markSent` returns false and the action throws before any email goes out. That ordering is what gives the "once" in the send-once rule.

## Across files

Order for a payment: signature check, `recordPayment` insert guarded by status, amount and currency, then the paid update. The insert and update are two statements, not one transaction.

Empty states: with no matching invoice, `recordPayment` returns quietly and the webhook still answers 200. Bad or missing signatures give 400, which the verifier saw.

No database column, migration or environment variable changed.

## What was not tested

The verifier ran the three runtime rules in the live app. It saw the org-scoped list, the 404, the sent page and the signed webhook cases. It reported them as holding. Screenshots cover the list, the 404 and the sent page. The webhook and pay results are in the verifier's text, with no picture.

The Stripe checkout redirect was not seen, because the sandbox key is a dummy.

The four lint rules have no recorded run in the evidence. No test of the rules, no CSV output and no run of the invoice-number proof is shown. The verifier says no test files or scripts changed.
