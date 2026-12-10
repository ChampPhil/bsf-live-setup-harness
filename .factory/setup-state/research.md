## 1. What the product is
- Ledgerly: a Next.js 15 web app (next-auth, Postgres, Stripe). Staff of a small business sign in, see invoices, send drafts by email, and customers pay by card on Stripe Checkout. Seen in package.json, app/, README.md.

## 2. How it is started today
- `docker compose up -d db` starts Postgres 16 (postgres:16-alpine, port 5432, user/pass/db all "ledgerly"). Found in compose.yaml. Changes: pulls an image, starts a container, binds host port 5432.
- `npm ci` installs packages (package.json). Changes: writes node_modules in the folder only; reads the npm registry.
- `npm run db:migrate` runs scripts/migrate.mjs. Applies db/migrations/*.sql, records them in schema_migrations. Changes: writes to the database named in DATABASE_URL.
- `npm run db:seed` runs scripts/seed.mjs. Deletes and rewrites org "Acme Studio": 3 customers, 6 invoices (INV-1001..1006), user alice@acme.test / ledgerly-demo-pass. Changes: database only. Safe to repeat.
- `npm run db:reset` drops the whole public schema, then migrates and seeds. Changes: wipes the database.
- `npm run build` then `npx next start -H 0.0.0.0 -p 3000` (.github/workflows/ci.yml, .factory/sandbox/manifest.json). `npm run dev` is the dev server. NEXT_PUBLIC_* values are baked in at build. Changes: writes .next in the folder; listens on port 3000.
- `GET /api/health` returns 200 when the database answers, 503 otherwise (app/api/health/route.ts).

## 3. How it is checked today
- Unit tests (vitest, `npm test`): lib/*.test.ts, app/api/health/route.test.ts, app/invoices/export/route.test.ts. Config in vitest.config.ts.
verdict: adopt. They run with no outside service.
- Repository test lib/invoice-repo.int.test.ts. Needs DATABASE_URL and migrated tables.
verdict: adopt. Works once the sandbox Postgres is up and migrated.
- Coverage: `npx vitest run --coverage` writes coverage/lcov.info (vitest.config.ts).
verdict: adopt. Needs no service beyond the tests.
- Seed data: scripts/seed.mjs, described above.
verdict: adopt. Idempotent and gives every journey its data.
- Test sign-in: the form on /login with alice@acme.test / ledgerly-demo-pass (credentials provider, lib/auth.ts). The sandbox also has .factory/sandbox/stubs/sign-in/mint.mjs that mints a next-auth JWT cookie from NEXTAUTH_SECRET.
verdict: adopt. The minted cookie matches the jwt callback (userId, orgId).
- CI job .github/workflows/ci.yml: Postgres service, typecheck, lint, db:reset, test, build, then a curl smoke test (landing text, login by csrf and credentials callback, dashboard greeting, CSV export, billing text, 401 when signed out).
verdict: adopt. Its steps run as they are. It uses a placeholder publishable key and no Stripe secret key.
- No end-to-end browser tests exist in the repo.
verdict: build new. The sandbox drives the journeys in section 6 itself.
- No test that covers the Stripe checkout call or the webhook (lib/stripe.ts, app/api/webhooks/stripe/route.ts).
verdict: build new. The sandbox needs a Stripe test key for checkout, and a locally signed event for the webhook.

## 4. What it needs from outside
- Postgres: all data. No test mode needed, a throwaway container is used. Without it every page fails and /api/health gives 503. Setting: DATABASE_URL.
- next-auth: session cookie signing, no outside call. Settings: NEXTAUTH_SECRET, NEXTAUTH_URL (also the base for Stripe return URLs, default http://localhost:3000). Without NEXTAUTH_SECRET sign-in fails.
- Stripe: creates a Checkout session (lib/stripe.ts, called from payInvoice in app/invoices/actions.ts) and verifies webhook signatures (app/api/webhooks/stripe/route.ts). It has a test mode: keys starting sk_test_ and pk_test_. The client is built on first use. Without STRIPE_SECRET_KEY, "Pay with card" throws an error (500) and no redirect happens. The webhook route needs only the signing secret and a signature header. The billing page reads the build-time publishable key; pk_live_ shows live, missing shows missing, anything else shows test (lib/stripe-mode.ts). Settings: STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET. Needs egress to api.stripe.com (the redirect goes to checkout.stripe.com).
- Stripe webhook secret can be a fake local value: any value works if the test event is signed with the same one. Real Stripe cannot reach the sandbox.
- Resend: sends invoice email by POST to api.resend.com/emails (lib/email.ts). Without a key and with EMAIL_TRANSPORT=log, the email is printed with console.warn and nothing is sent. If the transport is not "log" (default is resend) and no key, it throws. Settings: EMAIL_TRANSPORT, RESEND_API_KEY, EMAIL_FROM. RESEND_API_KEY can be a fake when the log transport is on.
- Sentry: optional. Nothing is sent from the code, it only reports on/off in /api/health. Setting: SENTRY_DSN (empty is off).
- Other setting: NEXT_PUBLIC_APP_NAME (brand in header, baked at build).
- Names are listed in .env.example. No values were read.

## 5. What takes time or depends on chance
- No background jobs, queues or schedules in the repo.
- `next build` and `npm ci` are slow. Done when they exit 0.
- Postgres start takes a few seconds. Done when `pg_isready -U ledgerly` succeeds (compose healthcheck).
- Server start takes seconds. Done when GET /api/health returns 200 (ci.yml polls up to 60 s).
- Stripe Checkout creation is a network call to api.stripe.com. Done when the server action redirects to a checkout.stripe.com URL.
- Webhook payment: only after a signed checkout.session.completed event is posted. recordPayment only changes invoices that are status sent, with the same amount and currency (lib/invoice-repo.ts). Done when the invoice page shows status "paid".
- Seeded dates are fixed (2026-11 to 2027-01), so the overdue count on the dashboard depends on the current date.
- The seed hashes the password with a random salt, so the stored hash differs per run. Sign-in is unaffected.

## 6. Where each main journey really lives
- Sign in: /login (app/login/page.tsx), posts to /api/auth/[...nextauth] (credentials). A wrong password returns to /login with an error.
- Dashboard: /dashboard (app/dashboard/page.tsx). CI expects "Welcome back, Alice Moreno"; the manifest probe expects "Outstanding".
- Invoice list and CSV: /invoices (app/invoices/page.tsx) and GET /invoices/export (app/invoices/export/route.ts), 401 when signed out. Whether the CSV holds only sent and paid invoices lives in toCsv in lib/invoices.ts. The export route itself just calls toCsv on listInvoices.
- Send a draft: /invoices/<id>, button "Send invoice" runs sendInvoice (app/invoices/actions.ts). It marks the invoice sent, prints the email in the log transport, writes email_log, redirects to ?sent=1. Seeded drafts: INV-1004 and INV-1006.
- Pay by card: /invoices/<id>, button "Pay with card" runs payInvoice, which calls createCheckout and redirects to Stripe. Success returns to ?paid=1. Seeded sent invoices: INV-1001 and INV-1003. The webhook is POST /api/webhooks/stripe.
- Billing check: /settings/billing (app/settings/billing/page.tsx, PublishableKey.tsx). Text "Stripe is connected in test mode" is expected by the manifest probe.
- Landing page: / (app/page.tsx). CI expects "invoices that get paid".

## 7. What it could not find
- I did not start the product. I only read files. The repair request (amend.json) is for STRIPE_SECRET_KEY as a Stripe test key in the sandbox app environment, plus egress to api.stripe.com. The repo cannot supply that key. The existing manifest has "egress": [] and no api.stripe.com entry, and the name is in .factory/sandbox/manifest.json as kind test_mode. The sandbox builder must add egress for api.stripe.com and checkout.stripe.com, and the key must come from the person's secret store.
- amend.json says RESEND_API_KEY and STRIPE_WEBHOOK_SECRET may be fakes. This matches the code (see section 4). DATABASE_URL and NEXTAUTH_URL must use sandbox addresses with loopback ports 5432 and 3000.
- No Stripe test-mode docs were read from the web. I did not check whether Stripe Checkout needs further egress (js.stripe.com is for the browser page only).
- No end-to-end tests, no Dockerfile for the app, no scheduled jobs found. I searched all tracked files outside .factory and .github.
