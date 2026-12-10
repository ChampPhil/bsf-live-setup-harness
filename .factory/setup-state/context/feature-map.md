# Feature map — Ledgerly

Ledgerly is a Next.js app for small studios to invoice customers and take card payments.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| `app/login` | Email and password sign-in page | `lib/auth.ts` via next-auth |
| `app/dashboard` | Outstanding amount and overdue count | `lib/invoice-repo.ts`, `lib/invoices.ts` |
| `app/invoices` | Invoice list, detail page, send and pay actions, CSV export route | `lib/invoice-repo.ts`, `lib/email.ts`, `lib/stripe.ts` |
| `app/settings/billing` | Shows whether Stripe is connected | `lib/stripe-mode.ts` |
| `app/api` | next-auth handler, `/api/health`, Stripe webhook | `lib/` |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| `lib` | Database, auth, money, invoice rules, email, Stripe | Pages go through `lib/` for Stripe and Resend |
| `components` | Shared React components | — |
| `db/migrations` | Ordered SQL files | Applied by `scripts/migrate.mjs` |
| `scripts` | Migration and demo-seed scripts | Local and CI only |

## Where things go

- **A new feature** gets its own folder under `app/`.
- **Something used by two features** moves to `lib/`, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

Stripe, Resend and Postgres run elsewhere; the repo only talks to them.
