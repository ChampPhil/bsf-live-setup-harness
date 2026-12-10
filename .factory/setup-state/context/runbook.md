# Runbook — Ledgerly

## Build

```bash
npm ci
npm run build
```

`NEXT_PUBLIC_*` variables are baked in at build, so set them first.

## Run

```bash
npm run db:migrate && npm run db:seed   # needs Postgres and DATABASE_URL
npx next start -H 0.0.0.0 -p 3000
```

The app is then at http://localhost:3000/login. Sign in as `alice@acme.test` / `ledgerly-demo-pass`.

## Test

```bash
npm test
npx vitest run --coverage   # writes coverage/lcov.info
```

Repository tests (`lib/invoice-repo.int.test.ts`) need `DATABASE_URL` and migrated tables.

## Verify

`/api/health` returns 200 when the database is reachable. Sandbox sessions come from `.factory/sandbox/stubs/sign-in/mint.mjs`, which signs a next-auth JWT with `NEXTAUTH_SECRET`.

## Paying by card in the sandbox

"Pay with card" calls Stripe with `STRIPE_SECRET_KEY` (a test key supplied from the runner's secret store) and redirects to checkout.stripe.com. The webhook is posted locally to `/api/webhooks/stripe`, signed with `STRIPE_WEBHOOK_SECRET`.
