# Feature map — ledgerly

Next.js (App Router) invoicing app: sign-in, invoices, Stripe Checkout payments, invoice email.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| `app/login` | email/password sign-in page | `lib/auth` |
| `app/dashboard` | outstanding amount and overdue count | `lib/invoice-repo`, `lib/invoices` |
| `app/invoices` | list, detail, send/pay server actions, CSV export route | `lib/invoice-repo`, `lib/email`, `lib/stripe` |
| `app/settings/billing` | Stripe connected state from the build-time publishable key | `lib/stripe-mode` |
| `app/api` | next-auth handler, `/api/health`, Stripe webhook | `lib/*` |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| `lib/` | db pool, repo queries, money, password, email, stripe, auth, telemetry | unit tests sit beside as `*.test.ts`; `*.int.test.ts` needs Postgres |
| `components/` | shared UI (`SignOutButton`) | |
| `db/migrations/` | ordered SQL applied by `scripts/migrate.mjs` | |
| `scripts/` | migrate and seed scripts | stateful; see runbook |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/` or `components/`, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

Postgres, Stripe and Resend run outside it; the factory sandbox starts a throwaway Postgres.
