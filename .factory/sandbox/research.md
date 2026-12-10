## 1. What the product is
- Ledgerly: a web app (Next.js 15 App Router, Postgres, next-auth, Stripe Checkout, Resend). Small studios send invoices and get paid by card. Staff reach it in a browser; customers only reach Stripe Checkout and email (README.md, package.json).

## 2. How it is started today
- `docker compose up -d db` starts Postgres 16 on 127.0.0.1:5432 with user, password and db all `ledgerly` (compose.yaml). It starts a container and an image pull. No volume is declared, so data stays inside the container.
- `npm ci` installs packages (package.json, ci.yml). It writes node_modules only.
- `npm run db:migrate` runs scripts/migrate.mjs. It applies db/migrations/001_init.sql and 002_payments.sql and records them in table schema_migrations. It changes the database named by DATABASE_URL. `npm run db:reset` first drops the whole public schema, then seeds.
- `npm run db:seed` runs scripts/seed.mjs. It deletes and re-creates org "Acme Studio", user alice@acme.test (password `ledgerly-demo-pass`, from the script), three customers and invoices INV-1001 to INV-1006 (1001 sent, 1002 paid, 1003 sent, 1004 draft, 1005 void, 1006 draft). It changes the database only.
- `npm run build` runs `next build` (ci.yml). It writes .next/. NEXT_PUBLIC_* values are baked in at this step.
- `npx next start -H 0.0.0.0 -p 3000` serves the built app (.factory/sandbox/manifest.json, ci.yml). `npm run dev` runs `next dev` (package.json). Both listen on a local port only.
- `GET /api/health` returns 200 when the database answers, 503 when not (app/api/health/route.ts).

## 3. How it is checked today
- Unit tests: `npm test` runs `vitest run` (package.json, vitest.config.ts). Files: lib/*.test.ts, app/invoices/export/route.test.ts.
  verdict: adopt, runs as is with no outside service.
- Repository test lib/invoice-repo.int.test.ts needs DATABASE_URL and migrated tables.
  verdict: adopt, once the sandbox Postgres is up and migrated.
- Typecheck and lint: `npm run typecheck`, `npm run lint` (ci.yml).
  verdict: adopt, no outside needs. The manifest drops them from the boot; the factory runs its own gates.
- Seed data: scripts/seed.mjs, described in section 2.
  verdict: adopt, it is deterministic and has all six journeys' data.
- CI smoke test in .github/workflows/ci.yml: builds, starts the app, signs in through next-auth's credentials callback with curl, then checks landing, dashboard, CSV export, billing page text and a 401 on anonymous export. It runs on GitHub with a Postgres service and the placeholder key `pk_test_ci_placeholder`.
  verdict: adopt, as a model for the sandbox probes. It does not cover pay or send.
- Test sign-in: .factory/sandbox/stubs/sign-in/mint.mjs mints a next-auth JWT cookie for alice using NEXTAUTH_SECRET and DATABASE_URL.
  verdict: adopt, the app also accepts real credentials sign-in (csrf + callback) as CI shows.
- End-to-end browser tests: none found in the repo.
  verdict: build new, the sandbox must click through the journeys itself.
- Stripe Checkout in tests: no test covers lib/stripe.ts createCheckout; CI uses a placeholder key only for the billing label.
  verdict: build new, needs a real Stripe test-mode key and network to api.stripe.com.

## 4. What it needs from outside
- Postgres. Stores orgs, users, customers, invoices, payments, email log. No test mode needed, run a local container. Without it every page fails and /api/health gives 503. Setting: DATABASE_URL (lib/db.ts).
- Stripe (api.stripe.com). Used by `createCheckout` in lib/stripe.ts, called from `payInvoice` in app/invoices/actions.ts. It calls `checkout.sessions.create` (mode payment, one line item, success and cancel URLs built from NEXTAUTH_URL), then redirects the browser to `session.url` (on checkout.stripe.com). The client is `new Stripe(key)` with no host override, so it always calls the real Stripe API. A dummy key fails with an auth error, so the pay journey cannot be seen. Stripe has a test mode: a `sk_test_...` key creates Checkout sessions with no money moved, and no stub is needed. Test card 4242 4242 4242 4242 works on the hosted page. Without STRIPE_SECRET_KEY, `stripe()` throws "STRIPE_SECRET_KEY is not set" at pay time only; other pages work. Settings: STRIPE_SECRET_KEY (server only), NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (build time; `pk_live_` prefix shows "live", other value shows "test", empty shows "not connected"; app/settings/billing/PublishableKey.tsx, lib/stripe-mode.ts).
- Stripe webhook. app/api/webhooks/stripe/route.ts checks the `stripe-signature` header with `stripe().webhooks.constructEvent` and STRIPE_WEBHOOK_SECRET, then on `checkout.session.completed` calls `recordPayment`. `stripe()` needs STRIPE_SECRET_KEY set even here (constructEvent is local, the client is built first). Stripe cannot reach a sandbox, so post a locally signed event using the sandbox's own secret (the SDK's `stripe.webhooks.generateTestHeaderString` builds the header). The event needs client_reference_id = invoice id and amount_total. Setting: STRIPE_WEBHOOK_SECRET.
- Resend (api.resend.com/emails). Sends invoice emails. With EMAIL_TRANSPORT=log it prints `[email] to=... subject=...` with console.warn and makes no call. If EMAIL_TRANSPORT is unset the default is `resend`, which needs RESEND_API_KEY and fails without it (lib/email.ts). Settings: EMAIL_TRANSPORT, RESEND_API_KEY, EMAIL_FROM.
- Sentry (optional). lib/telemetry.ts only reports whether SENTRY_DSN starts with https://; nothing is sent. Setting: SENTRY_DSN.
- next-auth. Settings: NEXTAUTH_URL, NEXTAUTH_SECRET. NEXT_PUBLIC_APP_NAME sets the brand (lib/brand.ts).
- All setting names the code reads: DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET, NEXT_PUBLIC_APP_NAME, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, EMAIL_TRANSPORT, RESEND_API_KEY, EMAIL_FROM, SENTRY_DSN. All are in .env.example. The sandbox manifest (.factory/sandbox/manifest.json) already maps them. Its Stripe entries are `test_mode` kind and take values from secrets STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY. Two verifier reports in amend.json say the dummy key blocked the Checkout redirect. So the fix is to supply real test-mode keys, not to write a stub.
- Egress domains needed for pay: api.stripe.com and checkout.stripe.com. The manifest `egress` list is empty today, and docs.stripe.com in .factory/sandbox/research-domains.txt is for reading docs only. Checkout pages also load assets from js.stripe.com and other *.stripe.com / *.stripecdn.com hosts; I did not verify the full list.

## 5. What takes time or depends on chance
- `npm ci` and `next build` take tens of seconds to minutes. Done when the command exits 0.
- Postgres start takes a few seconds. Done when `pg_isready -U ledgerly` succeeds (compose healthcheck) or port 5432 accepts. Migrate and seed must run after that.
- App start. Done when `/api/health` returns 200 (CI polls up to 60 s).
- Stripe `checkout.sessions.create` is a network call. Done when the browser lands on a `checkout.stripe.com` URL. It can fail on network or key problems and then the server action throws.
- Stripe webhook arrives later in real life. In the sandbox it is posted by hand; done when the invoice page shows paid.
- Resend: no wait with log transport. Done when the log line appears.
- No background jobs, queues or cron found in app/ or lib/. No random values found except the password salt in seed.mjs.
- Dates: seed uses fixed due dates (2026-12-01 for INV-1001, 2026-11-20 for INV-1003), so "overdue" counts depend on today's date.

## 6. Where each main journey really lives
- Sign in: /login (app/login/page.tsx), next-auth credentials in lib/auth.ts and app/api/auth. Wrong password shows an error.
- Dashboard: /dashboard (app/dashboard/page.tsx). Shows "Welcome back, <name>", Outstanding and overdue count.
- Invoices and CSV: /invoices (app/invoices/page.tsx) and /invoices/export (app/invoices/export/route.ts, 401 when anonymous).
- Send draft: /invoices/<id> (app/invoices/[id]/page.tsx) calls `sendInvoice` in app/invoices/actions.ts. Seed draft: INV-1004.
- Pay: same page calls `payInvoice`, then lib/stripe.ts, then redirect to Stripe. Seed sent invoice: INV-1001. Webhook: app/api/webhooks/stripe/route.ts.
- Billing: /settings/billing (app/settings/billing/page.tsx). Text "Stripe is connected in test mode." comes from the build-time publishable key.

## 7. What it could not find
- I did not start the product; I only read files. Cloud repair has no Docker and no Stripe key.
- No browser test setup, no Stripe stub, no Resend test setup in the repo. I searched the file list, package.json and ci.yml.
- I did not check the exact list of Stripe asset hosts Checkout loads, or whether the sandbox secrets hold valid test keys (values are not read).
- Prior research.md was absent in this run, so this file was written whole from the code, matching the findings quoted in amend.json.
