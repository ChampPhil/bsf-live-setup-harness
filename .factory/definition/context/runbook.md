# Runbook — ledgerly

## Build

```bash
npm ci
npm run build   # needs NEXT_PUBLIC_* set at build time
```

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is inlined into the bundle, so it must be set for the build, not only the server.

## Services and seed

Postgres 16 (compose.yaml: user/password/db all `ledgerly`, port 5432). `npm run db:reset` migrates from scratch and seeds Acme Studio (demo login alice@acme.test / ledgerly-demo-pass, invoices INV-1001..1006).

## Run

```bash
npx next start -H 127.0.0.1 -p 3000   # app at http://127.0.0.1:3000/
```

Health: `/api/health`. NEXTAUTH_URL must be `http://127.0.0.1:3000`.

## Test

```bash
npm test                      # vitest run; the Postgres integration test runs when DATABASE_URL is set
npx vitest run --coverage     # writes coverage/lcov.info
```

CI also runs `npm run typecheck` and `npm run lint`.

## Sign-in

next-auth JWT sessions. `.factory/sandbox/stubs/sign-in/mint.mjs` signs a `next-auth.session-token` cookie for the seeded user with NEXTAUTH_SECRET.

## Not exercised

Stripe webhook delivery and real Resend email (faked/log transport). STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY must be supplied as test-mode secrets; this setup did not see their values and did not boot the app.
