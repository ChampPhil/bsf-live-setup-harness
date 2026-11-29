# Feature map — ledgerly

Next.js App Router app for invoices and card payments for small studios (Postgres, next-auth credentials, Stripe Checkout, Resend email).

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| app/login | email/password sign-in form | lib/auth via next-auth |
| app/dashboard | outstanding/overdue summary | lib/auth, lib/invoice-repo, lib/invoices |
| app/invoices | list, detail, send and pay server actions, CSV export | lib/invoice-repo, lib/email, lib/stripe |
| app/settings/billing | Stripe connection status from the publishable key | lib/stripe-mode |
| app/api/auth, app/api/health, app/api/webhooks/stripe | next-auth handler, DB health, Stripe webhook | lib/auth, lib/db, lib/stripe, lib/invoice-repo |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| lib/ | repo queries, money, auth, email, stripe, db pool, telemetry | external services are reached only here (see AGENTS.md) |
| components/ | shared UI (SignOutButton) | |
| db/migrations | ordered SQL applied by scripts/migrate.mjs | |
| scripts/ | migrate and seed scripts | change persistent state |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/` or `components/`, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

No Stripe or Resend backend, no deploy config, no Dockerfile. Only a compose.yaml for Postgres.
