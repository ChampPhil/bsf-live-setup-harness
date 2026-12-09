## Start here

The app is a Next.js app in `app/` with shared code in `lib/`. ESLint, the linter the repo already runs, now loads four custom rules. They live in `.factory/guardrails/eslint/ledgerly-plugin.mjs` and are switched on in `eslint.config.mjs`. The factory needs to know each rule id, so they are listed in `.factory/rules/ledgerly.yaml`. Each rule has an entry in `.factory/guardrails/guardrails.yaml`. Three more entries are runtime checks that the verifier follows in the running app.

## .factory/guardrails/eslint/ledgerly-plugin.mjs

An ESLint plugin with four rules, new in this change.

- `sql-names-org` reads string and template literals. If one names invoices, customers, payments or email_log after FROM, JOIN, UPDATE or INTO and does not contain `org_id`, it reports. Functions named in `allowFunctions` are skipped.
- `session-first` looks at exported functions in `'use server'` files and exported route methods (GET, POST and so on). The first statement must call `requireUser` or `getServerSession`. It also reports `form.get("orgId")`-style reads.
- `no-float-money` reports `parseFloat`, `.toFixed`, and `* 100` or `/ 100`.
- `only-lib-talks-to-vendors` reports imports of `stripe` or `resend` and reads of `STRIPE_SECRET_KEY`, `RESEND_API_KEY` and `DATABASE_URL`.

## .factory/rules/ledgerly.yaml

A rule pack that registers the four rule ids with their bad and good examples, so the factory's list check accepts them.

## eslint.config.mjs

Four new blocks bind the rules to paths.

`sql-names-org` allows two functions. The first is `recordPayment`. The Stripe webhook has no signed-in user. The second is `GET`, the health check. The rule `session-first` skips the health, auth and Stripe webhook routes, which are public on purpose. The rule `no-float-money` skips `lib/money.ts`, because that file is the one place allowed to convert. The rule `only-lib-talks-to-vendors` covers `app/` and `components/` but not `lib/`, where the vendor calls belong. Test files are skipped by the SQL, money and vendor blocks. The old `no-console` rule block is untouched.

## lib/money.ts and lib/invoices.ts

`plainAmount(cents)` is new in `lib/money.ts`. It makes text like "12.50" with integer arithmetic. `toCsv` in `lib/invoices.ts` used `(cents / 100).toFixed(2)` and now calls it.

## lib/invoice-repo.ts

`logEmail` now takes `orgId` first and inserts only through a SELECT from invoices filtered by `org_id`. `recordPayment` now takes the currency. It inserts the payment only when the invoice is sent and its amount and currency match, and the unique session id makes a repeat do nothing. Only then does it mark the invoice paid.

## app/invoices/actions.ts and app/api/webhooks/stripe/route.ts

`sendInvoice` passes `user.orgId` to `logEmail`. `payInvoice` throws unless `canPay(invoice)`, so a draft or paid invoice never reaches Stripe checkout. The webhook passes `session.currency` to `recordPayment`.

## app/dashboard/page.tsx

An unused `import Stripe from "stripe"` was removed.

## Cross-cutting

Lint is clean after the fixes, so `baselines.json` is unchanged. The runtime guardrails are not run by this job. The proof that each static rule fails its bad example and passes its good one was done by running ESLint on temporary files, shown in the capture.

## Why a lint rule and not a type or a refactor

A type could stop one of these mistakes, such as a query helper that demands an org id. But it would not catch a literal SQL string written in a new file, or a new action that forgets to check the session. A rule that reads the code catches every future file the same way. The three behaviours that need the running app are runtime checks instead.

## Existing violations

Before the fixes, ESLint found these: `recordPayment` and the health check query without `org_id`, and `lib/invoices.ts` used `toFixed`. `app/dashboard/page.tsx` imported Stripe. The first two are now on the reviewed exception list or fixed, and the other two are fixed. That is fewer than 25 violations, so nothing was added to `baselines.json`.

## What was not tested

The three runtime guardrails were not run, because this job has no database or browser. The new `recordPayment` SQL and `logEmail` SQL were not run against Postgres. The integration test file for the repository is skipped without a database. Unit tests and type checking pass. Money columns in migrations and the `.env.example` list are not covered by these rules.
