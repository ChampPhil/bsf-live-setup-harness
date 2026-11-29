# Feature map — ledgerly

A Next.js 15 invoicing app: organisations send invoices, customers pay by Stripe Checkout.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| app/invoices | invoice list, detail page, send/pay server actions, CSV export route | lib/invoice-repo, lib/email, lib/stripe, lib/auth |
| app/dashboard | outstanding amount and overdue count | lib/invoice-repo, lib/auth |
| app/login | credentials sign-in form | next-auth |
| app/settings/billing | Stripe connection status from the build-time publishable key | lib/stripe-mode |
| app/api | next-auth handler, health check, Stripe webhook | lib/* |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| lib | db pool, repo queries, money, password, email, stripe, telemetry, auth | pages go through lib for Stripe, Resend and the database |
| components | shared UI (SignOutButton) | |
| db/migrations | ordered SQL migrations | applied by scripts/migrate.mjs |
| scripts | migrate and seed scripts | seed is the demo org Acme Studio |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/` or `components/`, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

Stripe, Resend and Sentry themselves; hosting and deploy config.
