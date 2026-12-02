# Runbook — ledgerly

## Build

```bash
npm ci && npm run build
```

`NEXT_PUBLIC_*` values (app name, Stripe publishable key) are baked in at build, so the env must be set for the build. The build needs no database.

## Run

```bash
npm run start -- -p 3000
```

The app is then at http://localhost:3000 (use `localhost`, matching `NEXTAUTH_URL`).

## Test

```bash
npm test
```

Unit tests always run; `lib/invoice-repo.int.test.ts` needs `DATABASE_URL` pointing at a migrated Postgres. Coverage: `npx vitest run --coverage` writes `coverage/lcov.info`.

## Verify

1. `GET /api/health` returns `{"ok":true,"db":"up"}`.
2. Sign in at /login as alice@acme.test (demo password in README), or use the minted session.
3. /dashboard shows Outstanding and Overdue; /invoices lists INV-1001..1006.

## Seed data

```bash
npm run db:migrate && npm run db:seed
```

Seed is idempotent for the Acme Studio org; it prints the demo login.

## Commands that change persistent state

| Command | Writes to | Only when |
| --- | --- | --- |
| `npm run db:reset` | drops the whole `public` schema at `DATABASE_URL` | local throwaway database only |
| `npm run db:migrate` / `db:seed` | `DATABASE_URL` | the target is the sandbox or local DB |

## Services this app needs

| Service | How it starts | Reached at |
| --- | --- | --- |
| Postgres 16 | `docker compose up -d db` (compose.yaml) | 127.0.0.1:5432 |

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| DATABASE_URL | postgres://ledgerly:ledgerly@127.0.0.1:5432/ledgerly |
| NEXTAUTH_URL | http://localhost:3000 |
| NEXTAUTH_SECRET | sandbox-only constant |
| NEXT_PUBLIC_APP_NAME | Ledgerly |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET_KEY | Stripe test-mode secrets |
| STRIPE_WEBHOOK_SECRET, RESEND_API_KEY | inert placeholders |
| EMAIL_TRANSPORT | log |
| EMAIL_FROM | billing@ledgerly.test |
| SENTRY_DSN | empty |
