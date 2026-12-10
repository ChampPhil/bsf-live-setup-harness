## 1. What the product is
Ledgerly is a web app (Next.js 15, React 19, next-auth, Postgres, Stripe, Resend) for small studios to send invoices and get paid. Staff of one org sign in at /login and use /dashboard, /invoices, /invoices/<id>, /settings/billing. Customers pay on Stripe Checkout. (package.json, app/)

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
verdict: adopt. They run as they are.
- Repository test lib/invoice-repo.int.test.ts. Needs DATABASE_URL and migrated tables.
verdict: adopt. Works once the sandbox Postgres is migrated.
- Coverage: `npx vitest run --coverage` writes coverage/lcov.info (vitest.config.ts).
verdict: adopt. Config is already there.
- Seed data: scripts/seed.mjs, described above.
verdict: adopt. Repeatable and covers every journey.
- Test sign-in: the form on /login with alice@acme.test / ledgerly-demo-pass (credentials provider, lib/auth.ts). The sandbox also has .factory/sandbox/stubs/sign-in/mint.mjs that mints a next-auth JWT cookie from NEXTAUTH_SECRET.
verdict: adopt. Both work with the seed and a known NEXTAUTH_SECRET.
- CI job .github/workflows/ci.yml: Postgres service, typecheck, lint, db:reset, test, build, then a curl smoke test (landing text, login by csrf and credentials callback, dashboard greeting, CSV export, billing text, 401 when signed out).
verdict: adopt. The install, build, test and start steps are reused; the checks stay in CI.
- No end-to-end browser tests exist in the repo.
verdict: build new. The sandbox walks the journeys itself.
- No test that covers the Stripe checkout call or the webhook (lib/stripe.ts, app/api/webhooks/stripe/route.ts).
verdict: build new. Needs a Stripe test key, egress to api.stripe.com, and a locally signed webhook post.

## 4. What it needs from outside
- Postgres: all data. No test mode needed, a throwaway container is used. Without it every page fails and /api/health gives 503. Setting: DATABASE_URL.
- next-auth: session cookie signing, no outside call. Settings: NEXTAUTH_SECRET, NEXTAUTH_URL (also the base for Stripe return URLs, default http://localhost:3000). Without NEXTAUTH_SECRET sign-in fails.
- Stripe: creates a Checkout session (lib/stripe.ts, called from payInvoice in app/invoices/actions.ts) and verifies webhook signatures (app/api/webhooks/stripe/route.ts). It has a test mode: keys starting sk_test_ and pk_test_. The client is built on first use. Without STRIPE_SECRET_KEY, "Pay with card" throws an error (500) and no redirect happens. The webhook route needs only the signing secret and a signature header. The billing page reads the build-time publishable key; pk_live_ shows live, missing shows missing, anything else shows test (lib/stripe-mode.ts). Settings: STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET. Needs egress to api.stripe.com (the redirect goes to checkout.stripe.com).
- Stripe, what the sandbox lacks today (repair request from the verifier, paths lib/stripe.ts and app/invoices/actions.ts): .factory/sandbox/manifest.json lists "egress": [], so no host is allowed. The app needs api.stripe.com on HTTPS 443 from the server (stripe 17.5.0 SDK default host). The sandbox env already lists STRIPE_SECRET_KEY as test_mode from a secret of the same name; the value was not read, so whether it is set is unknown. The sandbox is expected to allow api.stripe.com, and the key must be an sk_test_ key. The browser only needs to reach the checkout.stripe.com redirect; the app server does not call it.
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
- Sign in: /login (app/login/page.tsx), credentials callback at /api/auth/callback/credentials (lib/auth.ts).
- Dashboard: /dashboard (app/dashboard/page.tsx).
- Invoices and CSV: /invoices (app/invoices/page.tsx); export at /invoices/export (route.ts, 401 when signed out).
- Send a draft: /invoices/<id> form calling sendInvoice in app/invoices/actions.ts; writes email_log.
- Pay by card: /invoices/<id> form calling payInvoice in app/invoices/actions.ts, then lib/stripe.ts createCheckout; webhook at /api/webhooks/stripe.
- Billing: /settings/billing (app/settings/billing/page.tsx, PublishableKey.tsx).

## 7. What it could not find
- This is a cloud repair: the product was not started, and no value of any setting was read. Whether STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY exist in the sandbox secret is unknown.
- The earlier research.md was not on disk, so this file was rewritten from the code, the amend request and the sandbox manifest. I checked each item in sections 2 to 5 against compose.yaml, ci.yml, package.json, lib/ and app/.
- Not checked: the exact egress list format the sandbox accepts. I only saw `"egress": []` in the manifest.
