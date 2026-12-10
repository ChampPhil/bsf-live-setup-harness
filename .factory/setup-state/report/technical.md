## Start here

Ledgerly is a Next.js app that lets a small studio send invoices and take card payments. Its sandbox recipe is `.factory/sandbox/manifest.json`. The recipe says how to install, build, test and start the app. A Postgres container holds the data. A script, `.factory/sandbox/stubs/sign-in/mint.mjs`, makes a login cookie for the demo user. Stripe is called for real, using a test key. A run enters at `npm ci` and ends at the journey checks against `http://localhost:3000`.

The order of one run is fixed. Install comes first. Then the Postgres container starts. Then `npm run db:migrate` creates the tables, and `npm run db:seed` loads the demo data. Then the tests run, then the build, then `npx next start`. Checkers use the app last.

## .factory/sandbox/manifest.json

This file is the whole sandbox description. A verifier reported that "Pay with card" returned a server error. The cause is in `lib/stripe.ts`. It reads `STRIPE_SECRET_KEY` the first time a payment starts. If the variable is empty, it throws. The `payInvoice` action in `app/invoices/actions.ts` calls it, so the whole action fails.

The recipe already wired that name as a `test_mode` secret. That means the runner looks the value up by name in its own secret store. The recipe never holds the value. So this round changed no variable. It only made the record complete and honest.

This round added three things. First, `from_research` records, finding by finding, whether the recipe followed the researcher's notes. All six are followed. Second, the capabilities list now says the Checkout redirect is exercised. Third, `episode` has a second entry. It says the key's presence could not be checked from the agent container.

The egress list stays empty on purpose. The open network is on, so the boot can reach `api.stripe.com` and `checkout.stripe.com` without a listed host. Listing hosts there would only matter if the owner turned the open network off.

Each variable has a reason. `DATABASE_URL` points at `127.0.0.1:5432`, which is the Postgres service the recipe starts. `NEXTAUTH_URL` is `http://localhost:3000`, which is the app itself. It is also the base for the Stripe return links. `STRIPE_WEBHOOK_SECRET` is a local value. A test event posted to `/api/webhooks/stripe` is signed with the same value, so the route accepts it. `RESEND_API_KEY` is inert. `EMAIL_TRANSPORT=log` means `lib/email.ts` prints the email and never reads it.

## context/runbook.md

The runbook gains a short section on paying by card. It names the key, the redirect to Stripe, and the locally signed webhook. Later roles read this file first. It tells them what to expect when they click "Pay with card".

## context/feature-map.md, context/fundamentals.md, context/history.md

These are copied unchanged from the repository's own templates. Nothing new was found that belongs in them.

## research-domains.txt

This is an unchanged list of documentation hosts for Next.js, React, next-auth, Stripe, vitest and node-postgres. The spec role reads them when it researches.

## What was not tested

No boot ran in the agent container, so the key's presence is unverified. If `STRIPE_SECRET_KEY` is missing from the runner's store, the boot fails and names it. Resend delivery is not exercised. Stripe's own call to the webhook is not exercised. The full `npm test` and coverage commands are kept whole.
