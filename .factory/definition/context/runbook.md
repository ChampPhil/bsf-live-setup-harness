# Runbook — ledgerly

## Build

```bash
npm ci
npm run db:migrate && npm run db:seed && npm run build
```

Migration and seed run first because the repository tests and sign-in need tables and the demo user. Both are idempotent.

## Run

```bash
npx next start -H 127.0.0.1 -p 3000
```

The app is then at http://127.0.0.1:3000/.

## Test

```bash
npm test
```

Vitest. `lib/invoice-repo.int.test.ts` runs only when `DATABASE_URL` is set and needs migrated, seeded data. It marks INV-1006 as sent, so re-seed before running it again.

## Verify

- `GET /api/health` returns 200 when Postgres is reachable.
- Sign in at `/login` as alice@acme.test with the demo password from the README, land on `/dashboard`.
- `/invoices` lists INV-1001; `/settings/billing` says "connected in test mode" with a test publishable key.

## Seed data

```bash
npm run db:migrate && npm run db:seed
```

Writes Acme Studio, 3 customers, 6 invoices and the demo user. It deletes and recreates that org.

## Commands that change persistent state

| Command | Writes to | Only when |
| --- | --- | --- |
| `npm run db:reset` | drops the whole public schema in `DATABASE_URL` | local or throwaway databases only |
| `npm run db:seed` | replaces the Acme Studio org | demo/throwaway data |
| `npm run db:migrate` | applies `db/migrations` | any target you mean to migrate |

## Services this app needs

| Service | How it starts | Reached at |
| --- | --- | --- |
| Postgres 16 | sandbox service `postgres:16-alpine` | 127.0.0.1:5432 |

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| DATABASE_URL | throwaway Postgres at 127.0.0.1:5432 |
| NEXTAUTH_URL | http://127.0.0.1:3000 |
| NEXTAUTH_SECRET | sandbox-only value |
| NEXT_PUBLIC_APP_NAME | Ledgerly |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | test-mode secret by name (build-time) |
| STRIPE_SECRET_KEY | test-mode secret by name |
| STRIPE_WEBHOOK_SECRET | inert placeholder |
| EMAIL_TRANSPORT | log |
| RESEND_API_KEY | inert placeholder |
| EMAIL_FROM | billing@ledgerly.test |
| SENTRY_DSN | empty |
