# Runbook — ledgerly

## Build

```bash
npm ci && npm run build
```

`NEXT_PUBLIC_*` values are baked in at build, so the build env must carry them. The build does not need a database. A full `next build` did not finish inside the setup agent's time limit; the trial measures it.

## Run

```bash
npx next start -H 127.0.0.1 -p 3000
```

The app is then at http://127.0.0.1:3000/.

## Test

```bash
npm test
```

Vitest runs `**/*.test.ts`. `lib/invoice-repo.int.test.ts` runs only when `DATABASE_URL` is set and needs the db seeded (`npm run db:reset`) first. Coverage: `npx vitest run --coverage` writes `coverage/lcov.info`. Also declared: `npm run typecheck`, `npm run lint`.

## Verify

1. Start Postgres, run the seed, start the app.
2. Open /login, sign in as alice@acme.test / ledgerly-demo-pass; /dashboard greets Alice Moreno.
3. /invoices lists INV-1001..INV-1006; open one; export CSV at /invoices/export.
4. GET /api/health returns `{"ok":true,"db":"up"}`.

## Seed data

```bash
npm run db:reset
```

Drops and recreates the public schema, applies migrations, then inserts the Acme Studio org, three customers and six invoices. Marker: invoice INV-1001.

## Commands that change persistent state

| Command | Writes to | Only when |
| --- | --- | --- |
| npm run db:migrate | DATABASE_URL database | pointed at a local/throwaway db |
| npm run db:seed | DATABASE_URL database | same |
| npm run db:reset | DATABASE_URL database (drops everything) | local or CI only |

## Services this app needs

| Service | How it starts | Reached at |
| --- | --- | --- |
| Postgres 16 | `docker compose up -d db` locally; sandbox service | 127.0.0.1:5432 |

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| DATABASE_URL | local throwaway Postgres on 127.0.0.1:5432 |
| NEXTAUTH_URL | http://127.0.0.1:3000 |
| NEXTAUTH_SECRET | sandbox-only plain word |
| NEXT_PUBLIC_APP_NAME | Ledgerly |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | repository secret of the same name (Stripe test key) |
| STRIPE_SECRET_KEY | repository secret of the same name (Stripe test key) |
| STRIPE_WEBHOOK_SECRET | inert |
| EMAIL_TRANSPORT | log |
| RESEND_API_KEY | inert |
| EMAIL_FROM | billing@ledgerly.test |
| SENTRY_DSN | empty |

Sign-in: `node .factory/sandbox/stubs/sign-in/mint.mjs` prints a next-auth JWT cookie (`next-auth.session-token`) for the seeded demo user.
