# Runbook — ledgerly

## Build

```bash
npm ci && npm run build
```

NEXT_PUBLIC_* variables are read at build time.

## Run

```bash
npx next start -H 127.0.0.1 -p 3000
```

The app is then at http://127.0.0.1:3000/login.

## Test

```bash
npm test
```

Repository tests (`*.int.test.ts`) run only when DATABASE_URL points at a migrated Postgres.

## Verify

1. Sign in at /login as alice@acme.test / ledgerly-demo-pass.
2. /dashboard, /invoices (INV-1001 present), /settings/billing.
3. GET /api/health returns 200.

## Seed data

```bash
npm run db:reset
```

Migrates and seeds Acme Studio with 3 customers and 6 invoices.

## Commands that change persistent state

| Command | Writes to | Only when |
| --- | --- | --- |
| npm run db:reset | DATABASE_URL database (drops schema) | the database is the throwaway sandbox one |
| npm run db:migrate | DATABASE_URL database | same |

## Services this app needs

| Service | How it starts | Reached at |
| --- | --- | --- |
| Postgres 16 | postgres:16-alpine (compose.yaml / sandbox service) | 127.0.0.1:5432 |

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| DATABASE_URL | postgres://ledgerly:ledgerly@127.0.0.1:5432/ledgerly |
| NEXTAUTH_URL | http://127.0.0.1:3000 |
| NEXTAUTH_SECRET | sandbox-only plain word |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET_KEY | from repository secrets (test mode) |
| STRIPE_WEBHOOK_SECRET, RESEND_API_KEY | inert placeholders |
| EMAIL_TRANSPORT | log |
