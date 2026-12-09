## Start here

Ledgerly is a web app for invoices. A person signs in, sees a dashboard, lists invoices, sends drafts and pays by card. It is built with Next.js and stores data in Postgres, a database server.

The sandbox is a recipe the factory uses to run the app for real. The recipe is one file, `manifest.json`. A second file, `stubs/sign-in/mint.mjs`, makes a logged-in session. The context files describe the repo for other agents.

A run starts by installing packages, then building. Next it starts Postgres, migrates and seeds the data, runs the tests, and starts the app on port 3000.

## manifest.json

This file is the whole recipe. It lists the commands: `npm ci`, `npm run build`, `npm test`, and `npx next start -H 0.0.0.0 -p 3000`. It uses the repo's own scripts `db:migrate` (once, as warm-up) and `db:seed` (the seed, safe to repeat because it deletes the demo org and writes it again).

The environment is closed. `DATABASE_URL` points at the throwaway Postgres on 127.0.0.1:5432. `NEXTAUTH_URL` is `http://localhost:3000`. The two Stripe keys come from secrets by name. The webhook secret is a local word. `EMAIL_TRANSPORT=log` makes email print to the server log, so `RESEND_API_KEY` is inert.

The `NEXT_PUBLIC_` names are set during the build because the browser bundle bakes them in. The page `/settings/billing` reads the publishable key that way.

Dependencies each have a probe. Postgres is proven by `/invoices` showing `INV-1001`. Sign-in is proven by `/dashboard` showing `Outstanding`. Stripe is proven by the billing page saying it is connected in test mode.

## stubs/sign-in/mint.mjs

This script makes a session for the seeded user `alice@acme.test`. It reads that user's id and org from Postgres. It then calls `encode` from `next-auth/jwt` with `NEXTAUTH_SECRET` and the fields `userId` and `orgId`, which `lib/auth.ts` reads back in its `jwt` and `session` callbacks. It prints a cookie named `next-auth.session-token`.

## context files

`feature-map.md`, `runbook.md`, `fundamentals.md` and `history.md` hold what was found by reading the code. `research-domains.txt` lists documentation hosts. `recipe-journeys.json` says how each saved journey is tested.

## Order and failure

Warm-up must run before seed, and seed before sign-in. If Postgres is down, `/api/health` returns 503. If a Stripe secret is missing, the boot fails and names it.

## Why each choice was made

The database is a real Postgres 16 container, the same image the repo's `compose.yaml` and its CI use. No second database was invented. The port is 5432 because that is what `DATABASE_URL` in `.env.example` expects.

The app binds to `0.0.0.0` and `app_url` says `localhost`. The sign-in library, next-auth, compares the origin in `NEXTAUTH_URL` with the address of each request. Using `localhost` in both places avoids a mismatch.

The coverage command is `npx vitest run --coverage`. It runs the same tests as `npm test` and writes `coverage/lcov.info`. The `vitest.config.ts` file already asks for the `lcov` reporter and includes `app/**` and `lib/**`.

One line was dropped on purpose. The repo's CI also runs typecheck, lint and a curl smoke test. Those are checks, not things the app needs installed, so they stay out of the install, build and run commands.

The `lib/invoice-repo.int.test.ts` tests only run when `DATABASE_URL` is set. Because the sandbox sets it and migrates first, they run here instead of being skipped.

## What was not tested

Nothing was booted here, because the agent cannot start Postgres. The Stripe webhook from Stripe itself and real Resend email are not exercised.
