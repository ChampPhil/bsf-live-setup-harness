# Feature map

Ledgerly is a Next.js (App Router) app for invoices and card payments for small studios. Data is in Postgres. (README.md, package.json)

## Pages (`app/`)
- `app/page.tsx`: landing page with a Sign in link to `/login`.
- `app/login/page.tsx`: email and password sign in (next-auth credentials).
- `app/dashboard/page.tsx`: greeting, outstanding amount, overdue count, draft count.
- `app/invoices/page.tsx`: invoice list, search by customer, link to CSV export.
- `app/invoices/[id]/page.tsx`: one invoice; send a draft, pay, dispute, clear dispute.
- `app/invoices/actions.ts`: server actions `sendInvoice`, `payInvoice`, `disputeInvoice`, `clearInvoiceDispute`.
- `app/settings/billing/`: shows Stripe mode from the publishable key baked in at build time.
- `components/SignOutButton.tsx`: sign out button.

## API routes
- `app/api/health/route.ts`: GET, 200 if the database answers, 503 otherwise.
- `app/api/webhooks/stripe/route.ts`: POST; verifies Stripe signature, on `checkout.session.completed` records the payment.
- `app/api/auth/[...nextauth]/route.ts`: next-auth endpoints.
- `app/invoices/export/route.ts`: GET CSV of sent and paid invoices; 401 if not signed in.

## Library (`lib/`)
- `db.ts`: lazy pg pool, `query()`.
- `invoice-repo.ts`: all SQL for invoices, payments, email log, user lookup. Every invoice query takes `orgId`.
- `invoices.ts`: pure invoice logic (overdue, outstanding, CSV, search, dispute reason).
- `money.ts`: money formatting. `password.ts`: scrypt hashing. `auth.ts`: next-auth options and `requireUser()`.
- `stripe.ts`: Stripe client and checkout creation. `stripe-mode.ts`: test/live/missing from key.
- `email.ts`: invoice email via Resend or log transport. `telemetry.ts`: whether SENTRY_DSN is set. `brand.ts`: app name.

## Database (`db/migrations/`)
001_init (orgs, users, customers, invoices), 002_payments (payments, email_log), 003_disputes (dispute columns with check constraints).

## Scripts
`scripts/migrate.mjs` (apply migrations, `--reset` drops schema), `scripts/seed.mjs` (demo org "Acme Studio").

## Factory
`.github/workflows/factory-*` and `.github/ISSUE_TEMPLATE/` are the software-factory automation, not product code.

`.factory/` holds the factory definition (roles, rubrics, policy, bin runner); it is also not product code.
