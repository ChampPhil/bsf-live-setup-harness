# Runbook

Prereqs: Node 22, Postgres 16 (README uses `docker compose up -d db`; compose.yaml defines db ledgerly/ledgerly/ledgerly on 5432).

- Env: copy `.env.example` to `.env` and fill placeholders. Needed to run: DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET, NEXT_PUBLIC_APP_NAME, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, EMAIL_TRANSPORT=log. Stripe/Resend keys only for payments and real email.
- Install: `npm ci` (proved).
- Migrate and seed: `npm run db:reset` (proved; also `db:migrate`, `db:seed`). Seed prints the demo login.
- Run: `npm run dev` (proved with `next dev -H 127.0.0.1 -p 3000`; `/api/health` answered ok). Build: `npm run build`, then `npm start`.
- Test: `npm test` (DB tests need DATABASE_URL), `npm run typecheck`, `npm run lint`. I did not run these.
- Sandbox note: no Docker; I used a local Postgres binary (/usr/lib/postgresql/*/bin initdb/pg_ctl) with trust auth, if present.
