# How to verify a change in Ledgerly

Ledgerly is a Next.js invoicing app backed by Postgres. Every change is checked against the running app, not just the tests.

## Start it
1. `npm run db:reset` (migrates and seeds the test database).
2. `npm run build && npx next start -H 127.0.0.1 -p 3000`. Wait for `GET /api/health` to return 200.

## Behaviors to exercise (pick the ones the change touches)
- **Sign in:** fetch `/api/auth/csrf`, then POST credentials `alice@acme.test` / `ledgerly-demo-pass` to `/api/auth/callback/credentials`, keeping the cookie jar.
- **Dashboard:** `/dashboard` greets "Welcome back, Alice Moreno".
- **Invoices:** `/invoices` lists seeded invoices; `/invoices/export` returns CSV containing `INV-1001` when signed in and HTTP 401 when not.
- **Billing:** `/settings/billing` shows the Stripe mode ("connected in test mode").
- **Money:** amounts are integer cents everywhere. Check any new amount in the response and the database as whole numbers.
- **Organisation scope:** sign in as a user of one organisation and confirm no row from another organisation appears.

## Evidence to capture
- The HTTP status and the relevant part of each response body.
- A database query showing the stored state after a write (always filtered by `org_id`).
- The output of `npm run typecheck`, `npm run lint` and `npm test`.
- A screenshot of any page whose layout changed.

Stripe and Resend are never called for real in the sandbox: Stripe uses placeholder test keys and email uses `EMAIL_TRANSPORT=log`.
