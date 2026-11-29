# Runbook — ledgerly

## Build

```bash
npm ci
npm run build
```

`NEXT_PUBLIC_*` values are baked in here, so set them for the build, not just the server.

## Run

```bash
npx next start -H 127.0.0.1 -p 3000
```

The app is then at http://127.0.0.1:3000/login.

## Test

```bash
npm test
```

Repository tests (`*.int.test.ts`) run only when `DATABASE_URL` is set and the DB is seeded. Coverage: `npx vitest run --coverage` (lcov at `coverage/lcov.info`).

## Verify

1. `GET /api/health` returns `{"ok":true,"db":"up"}`.
2. Sign in at `/login` as `alice@acme.test` / `ledgerly-demo-pass`.
3. `/dashboard`, `/invoices`, `/settings/billing` render.

## Seed data

```bash
npm run db:reset
```

Drops the public schema, migrates, and seeds Acme Studio with six invoices (INV-1001..1006).

## Commands that change persistent state

| Command | Writes to | Only when |
| --- | --- | --- |
| `npm run db:reset` | whole database named by `DATABASE_URL` (drops schema) | a throwaway database |
| `npm run db:migrate` | `DATABASE_URL` | the target is intended |
| `npm run db:seed` | `DATABASE_URL` | the target is intended |

## Services this app needs

| Service | How it starts | Reached at |
| --- | --- | --- |
| Postgres 16 | `postgres:16-alpine` (compose.yaml `db`) | 127.0.0.1:5432 |

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| DATABASE_URL | postgres://ledgerly:ledgerly@127.0.0.1:5432/ledgerly |
| NEXTAUTH_URL | http://127.0.0.1:3000 |
| NEXTAUTH_SECRET | sandbox-nextauth-secret |
| NEXT_PUBLIC_APP_NAME | Ledgerly |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | secret of the same name (test mode) |
| STRIPE_SECRET_KEY | secret of the same name (test mode) |
| STRIPE_WEBHOOK_SECRET | sandbox (fake) |
| EMAIL_TRANSPORT | log |
| RESEND_API_KEY | sandbox (fake) |
| EMAIL_FROM | billing@ledgerly.test |
| SENTRY_DSN | empty |
