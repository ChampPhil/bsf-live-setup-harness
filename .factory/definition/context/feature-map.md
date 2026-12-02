# Feature map — ledgerly

Ledgerly: invoices and card payments for small studios (Next.js App Router, Postgres, next-auth, Stripe Checkout, Resend).

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| `app/login` | email/password sign-in page | `lib/auth.ts` |
| `app/dashboard` | outstanding amount and overdue count | `lib/invoice-repo.ts`, `lib/invoices.ts` |
| `app/invoices` | list, detail, send/pay actions, `export` CSV route | `lib/invoice-repo.ts`, `lib/email.ts`, `lib/stripe.ts` |
| `app/settings/billing` | Stripe connected/test-mode display | `lib/stripe-mode.ts` |
| `app/api/auth` | next-auth handler | `lib/auth.ts` |
| `app/api/health` | DB reachability probe | `lib/db.ts`, `lib/telemetry.ts` |
| `app/api/webhooks/stripe` | checkout-completed webhook that records payment | `lib/stripe.ts`, `lib/invoice-repo.ts` |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| `lib/` | db pool, repo queries, money, auth, Stripe, email, telemetry, with colocated `*.test.ts` | pages go through `lib/` for Stripe/Resend |
| `components/` | shared React components | none found beyond layout use |
| `db/migrations` | ordered SQL (`001_init`, `002_payments`) | applied by `scripts/migrate.mjs` |
| `scripts/` | `migrate.mjs`, `seed.mjs` | local/CI only |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/`, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

Stripe and Resend themselves; Sentry reporting (only an on/off check exists).
