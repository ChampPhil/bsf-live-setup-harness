# Feature map — Ledgerly

Next.js App Router app for small-studio invoicing: Postgres, next-auth credentials, Stripe Checkout, Resend email.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| app/login, app/dashboard | sign-in page and totals | lib/auth, lib/invoice-repo |
| app/invoices | list, detail, send/pay server actions, CSV export | lib/invoice-repo, lib/email, lib/stripe |
| app/settings/billing | billing page and publishable-key component | lib/auth, lib/stripe-mode |
| app/api | next-auth route, health, Stripe webhook | lib/ |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| lib/ | db pool, repo queries, auth, money, email, stripe, telemetry | Pages go through lib/; tests sit beside code |
| db/migrations | ordered SQL migrations | applied by scripts/migrate.mjs |
| scripts/ | migrate and demo seed | local and CI only |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/`.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

Stripe, Resend and Postgres themselves; deployment config.
