# Runbook

Prereqs: Node 22, Postgres 16 (README uses `docker compose up -d db`; compose.yaml defines db ledgerly/ledgerly/ledgerly on 5432).

- Env: copy `.env.example` to `.env` and fill placeholders. Needed to run: DATABASE_URL, NEXTAUTH_URL, NEXTAUTH_SECRET, NEXT_PUBLIC_APP_NAME, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, EMAIL_TRANSPORT=log. Stripe/Resend keys only for payments and real email.
- Install: `npm ci` .
- Migrate and seed: `npm run db:reset` (also `db:migrate`, `db:seed`). Seed prints the demo login.
- Run: `npm run dev`. Build: `npm run build`, then `npm start`.
- Test: `npm test` (DB tests need DATABASE_URL), `npm run typecheck`, `npm run lint`. I did not run these.

- Not run in this pass: this sandbox has no `node_modules` and no Postgres server (psql and docker clients exist, but Docker in Docker is not supported), and running needs a `.env`, which I may not load. Commands come from package.json, README.md and ci.yml.
