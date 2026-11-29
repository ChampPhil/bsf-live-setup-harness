# Runbook — Ledgerly

## Build

```bash
npm ci && npm run build
```

Build needs no database (the pool is lazy). `NEXT_PUBLIC_*` values are baked in at build, so set them before building.

## Run

```bash
npx next start -H 127.0.0.1 -p 3000
```

The app is then at http://127.0.0.1:3000/.

## Test

```bash
npm test
```

Repository tests (`lib/invoice-repo.int.test.ts`) run only when `DATABASE_URL` is set and the database has been migrated and seeded. Coverage: `npx vitest run --coverage` (lcov at coverage/lcov.info).

## Verify

- `/api/health` answers 200 when Postgres is reachable.
- Signed in as alice@acme.test, `/dashboard` greets "Welcome back", `/invoices` lists INV-1001, `/settings/billing` shows "Stripe is connected in test mode".

## Seed data

```bash
npm run db:reset
```

Drops the public schema, migrates, and seeds Acme Studio with the demo user and six invoices (INV-1001 is the marker).

## Commands that change persistent state

| Command | Writes to | Only when |
| --- | --- | --- |
| npm run db:reset | the database in DATABASE_URL (drops everything) | the target is a throwaway database |
| npm run db:migrate | the database in DATABASE_URL | migrating |

## Services this app needs

| Service | How it starts | Reached at |
| --- | --- | --- |
| Postgres 16 | sandbox service (compose.yaml `db` locally) | 127.0.0.1:5432 |

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| DATABASE_URL | postgres://ledgerly:ledgerly@127.0.0.1:5432/ledgerly |
| NEXTAUTH_URL | http://127.0.0.1:3000 |
| NEXTAUTH_SECRET | sandbox-only value |
| NEXT_PUBLIC_APP_NAME | Ledgerly |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET_KEY | Stripe test-mode secrets |
| STRIPE_WEBHOOK_SECRET, RESEND_API_KEY | inert placeholders |
| EMAIL_TRANSPORT | log |
| EMAIL_FROM | billing@ledgerly.test |
| SENTRY_DSN | empty |
