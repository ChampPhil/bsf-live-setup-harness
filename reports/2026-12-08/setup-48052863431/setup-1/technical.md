## Start here

Ledgerly is a Next.js app for invoices. One Next.js server on port 3000 serves the pages and the API routes. It reads a Postgres database. The sandbox recipe lives in one file, `.factory/sandbox/manifest.json`. A request enters at port 3000 and ends at Postgres or at Stripe's test API.

## .factory/sandbox/manifest.json

This file tells the factory how to install, build, seed, test and run the app.

Before this change it already held the full recipe. Its `commands.run` is `npm run start -- -p 3000`. Its `services` entry starts `postgres:16-alpine`, the same image as `compose.yaml`. `commands.seed` runs `npm run db:migrate && npm run db:seed`. The `sign_in` command runs `.factory/sandbox/stubs/sign-in/mint.mjs`, which signs a next-auth session token with `NEXTAUTH_SECRET`.

Now the only change is a new `episode` entry. It records that the two reports asked for a start command that already exists. Nothing else changed. The recipe stays on the production build because `NEXTAUTH_URL` is `http://localhost:3000`, and a `127.0.0.1` binding would mismatch it.

### Why the production build

`commands.build` runs `npm run build`, which compiles every page ahead of time. `commands.run` then starts the compiled app with `next start`. This is quicker to boot and steadier than `next dev`, which compiles pages on first visit and can time out a probe. The `env` list also sets `NEXT_PUBLIC_APP_NAME` and the Stripe publishable key. These end up inside the browser bundle. Next.js reads names with the `NEXT_PUBLIC_` prefix when it builds. It does not read them again when it starts. So they must be present for the build step.

### How the two reports map to existing fields

The first report named the web surface, the pages at `/login`, `/dashboard`, `/invoices` and `/settings/billing`. The second named the API surface: `GET /api/health`, `POST /api/webhooks/stripe`, next-auth at `/api/auth/*` and the CSV export at `/invoices/export`. All of these are files under `app/`. Next.js compiles them into one server. So `commands.run` covers both, and `app_url` points at `http://localhost:3000/dashboard`.

### The database setup

`commands.seed` runs `scripts/migrate.mjs` and then `scripts/seed.mjs`. The seed fills invoices INV-1001 to INV-1006 for the organisation that alice belongs to. The Postgres probe expects the text INV-1001 on `/invoices`, so it fails if the seed did not run.

## Across files

The order is install, build, migrate and seed, test, then run and probe. Probes fetch `/dashboard`, `/invoices` and `/settings/billing` signed in. The Stripe key is read from the sandbox secret store, so the recipe holds only its name. No new secret or host was added.

## What was not tested

This section lists the gaps plainly so no later agent assumes more than was proven.

The Stripe webhook is not exercised, because no real webhook secret exists. Checkout creation fails because the Stripe key is a placeholder. Resend delivery is not exercised, because emails go to the server log. I did not boot the app in this run. The prior trial reached `renders`.

The Stripe return URLs depend on `NEXTAUTH_URL`, so they are unchecked beyond the billing page. Sign-in through the login form is covered only by the minted session, not by typing a password into `/login`.
