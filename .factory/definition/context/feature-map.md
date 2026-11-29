# Feature map — ledgerly

Next.js App Router app for invoices and card payments for small studios.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| app/login, app/dashboard | sign-in page and org dashboard | lib/auth, lib/invoice-repo |
| app/invoices | list, detail, send/pay actions, CSV export | lib/invoice-repo, lib/stripe, lib/email |
| app/settings/billing | Stripe connection display | lib/stripe-mode |
| app/api | next-auth, health, Stripe webhook routes | lib/auth, lib/stripe, lib/invoice-repo |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| lib | db pool, repo, auth, money, email, stripe, telemetry | pages go through lib for Stripe/Resend |
| components | SignOutButton | |
| db/migrations | SQL schema | applied by scripts/migrate.mjs |
| scripts | migrate and seed | |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/` or `components/`.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

Stripe, Resend and Sentry are external; Postgres is started from compose.yaml.
