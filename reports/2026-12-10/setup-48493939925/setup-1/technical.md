# Technical breakdown

## Start here

Ledgerly is a web app for small studios to send invoices and get paid by card. It is built with Next.js, a web framework. It keeps its data in Postgres, a database. It takes card payments through Stripe, a payment company.

The factory needs a recipe to run this app for real. The recipe is a file called the manifest. The last boot was refused for a paperwork reason: the manifest had no answer for each finding in the researcher's notes. This round keeps the working design and adds those answers.

The data flows in this order. The factory installs packages, builds the app, starts Postgres, migrates and seeds it, then starts the app and opens pages in a browser.

## .factory/sandbox/manifest.json

This file describes the sandbox. It was already complete and it is kept as it was.

- Install is `npm ci`. Build is `npm run build`. Run is `npx next start -H 0.0.0.0 -p 3000`.
- Postgres 16 starts as a service on port 5432. `npm run db:migrate` builds the tables. `npm run db:seed` loads the demo studio "Acme Studio" and invoices INV-1001 to INV-1006.
- `DATABASE_URL` points at that Postgres. `NEXTAUTH_URL` is `http://localhost:3000`, the app's own address.
- Stripe keys use the `test_mode` kind. The boot reads them by name from a private store, and the agent never sees the values. With a real test secret key, the pay button creates a real Checkout session with no money moved.
- `STRIPE_WEBHOOK_SECRET` is a local value. Stripe cannot reach the sandbox, so a signed event is posted by hand.
- `EMAIL_TRANSPORT=log` makes invoice emails print to the server log. `RESEND_API_KEY` is inert.
- The network is open, so `egress` stays empty.

New in this round is `from_research`. It holds 31 lines, one per finding in sections 2 to 5 of the research notes. Each says whether the recipe followed the finding. Two differ: the typecheck and lint steps, and the curl smoke test from the CI file. Those are CI checks, not part of running the app.

## .factory/sandbox/stubs/sign-in/mint.mjs

This script makes a login for the test user alice. It signs a next-auth token, the same kind the app's own sign-in produces, using `NEXTAUTH_SECRET`. The factory runs it once the app is up and sets the returned cookie. It is unchanged.

## Context files

`context/feature-map.md`, `context/runbook.md`, `context/fundamentals.md` and `context/history.md` are copied from the existing files, which already match the repo. `runbook.md` lists the build, run and test commands.

## Order and failure

Postgres must answer before migrate and seed run. The app's `/api/health` returns 200 only when the database answers. If a Stripe key name is missing from the private store, the build or the pay probe fails and the boot reports it.

## Why the answers were written one by one

The boot checks that every research finding has a matching line. A blanket sentence would not pass. So each finding is quoted in full and given its own status and reason. This also leaves a record that a later reader can search.

## What was not tested

No boot ran in the agent's own sandbox, because it cannot start Postgres. `bsf sandbox check` accepted the manifest. The Stripe key names are assumed present. Dates in the seed are fixed, so the overdue count depends on today's date.
