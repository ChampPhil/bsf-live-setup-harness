# Feature map — ledgerly

Next.js App Router app for invoices and card payments, backed by Postgres.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| `app/login`, `app/api/auth` | email/password sign-in (next-auth credentials) | `lib/auth`, `lib/password` |
| `app/dashboard` | outstanding amount and overdue count | `lib/invoice-repo`, `lib/invoices` |
| `app/invoices` | list, detail, CSV export, send and pay actions | `lib/invoice-repo`, `lib/email`, `lib/stripe` |
| `app/settings/billing` | Stripe connected/mode display | `lib/stripe-mode` |
| `app/api/webhooks/stripe` | marks invoices paid from Stripe events | `lib/stripe`, `lib/invoice-repo` |
| `app/api/health` | DB reachability check | `lib/db` |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| `lib/` | db pool, repo queries, money, email, Stripe, auth, telemetry | pages go through `lib/` for vendors |
| `components/` | shared UI (e.g. sign-out button) | |
| `db/migrations` | ordered SQL migrations | applied by `scripts/migrate.mjs` |
| `scripts/` | migrate and seed scripts | |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/`, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

No background jobs, no admin area, no mobile client. Stripe and Resend are external.
