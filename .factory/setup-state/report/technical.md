## Start here

Ledgerly is a web app for small studios. Staff sign in, see what customers owe, send invoices and take card payments. The sandbox is the recipe the factory uses to run this app for real. The recipe lives in `.factory/sandbox/manifest.json`.

The parts are these:

- The app, a Next.js server on port 3000.
- A throwaway Postgres database in a container, on port 5432.
- A small script (`stubs/sign-in/mint.mjs`) that makes a logged-in cookie.
- Stripe, the payment company, reached with its test keys.
- Email, which is printed to the log and not sent.

A run starts with `npm ci`, then `npm run build`. The database starts, `npm run db:migrate` creates the tables, and `npm run db:seed` adds sample invoices. Then `npx next start` serves the app.

## .factory/sandbox/manifest.json

This file describes the whole sandbox. The last boot was refused for one reason. The file had no `from_research` list. That list says, for each finding of the research notes, whether the recipe followed it.

This round adds that list. Each of the 33 findings has one line: `followed` or `differs`, with a reason. The rest of the recipe is unchanged, because every other part passed or was never questioned.

Two findings differ from the recipe:

- `npm run db:reset` is not used. It wipes the database, and a fresh sandbox does not need that.
- The research notes asked for `api.stripe.com` in `egress`. `egress` is the list of outside hosts the app may call. With the open network on, that list stays empty, because the app can already reach the public internet. If the owner turns the open network off, that host must be added.

The `env` list gives each setting a kind. `DATABASE_URL` points at the sandbox database. `NEXTAUTH_URL` is `http://localhost:3000`. The two Stripe keys are `test_mode`, which means the boot looks them up by name in the runner's secrets. The webhook secret is a local value, `whsec_sandbox_local`. Email uses `EMAIL_TRANSPORT=log`.

Three dependencies have probes. A probe is a page check that passes only when the stand-in works. Postgres is proved when `/invoices` shows INV-1001. Sign-in is proved when `/dashboard` shows Outstanding. Stripe is proved when `/settings/billing` says Stripe is connected in test mode.

## stubs/sign-in/mint.mjs

This script prints a session cookie for the seeded user `alice@acme.test`. It signs a next-auth token with `NEXTAUTH_SECRET`, the way `lib/auth.ts` expects. It is unchanged.

## context and how-to-use.md

The four context files and `how-to-use.md` describe the same recipe. They match the repo today and are unchanged in substance.

## What cuts across files

Order matters. The database must be up before `warm_up` and `seed`. The build must see the `NEXT_PUBLIC_*` names, because the browser bundle bakes them in. Seed dates are fixed, so the overdue count on the dashboard depends on today's date.

## What was not tested

Nothing was booted here, because the agent cannot start containers. I do not know whether `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` exist in the runner's secrets. Stripe's own webhook call is not exercised. Real email delivery is not exercised.

The checks that the repo's own CI runs, typecheck, lint and a curl smoke test, are listed under `dropped` in the manifest. They are CI checks and not install, build, test or run steps. The factory runs its own static gates instead.
