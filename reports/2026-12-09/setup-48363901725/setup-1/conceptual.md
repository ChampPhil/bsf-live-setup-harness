## The problem

A person who wants a change to Ledgerly needs the factory to try it in a running copy of the app. Today the factory does not know how to start one. Without that, it cannot click Send on an invoice or check a total.

## The idea

Think of a rehearsal stage. It has real scenery where that is cheap: a real database, a real login screen. It has props where the real thing is out of reach, such as email that prints to a log.

## How it works, step by step

1. The factory installs the packages and builds the app.
2. It starts a fresh Postgres database and creates the tables with the repo's migration script.
3. It loads demo data: one studio, one user, six invoices.
4. It runs the repo's full test suite.
5. It starts the app on port 3000.
6. It makes a login for the demo user, the same kind the app makes after a password check.
7. It opens pages as that user and checks for known text, such as an invoice number.

## What we chose not to do

We did not fake the database. We did not shrink the tests. We did not invent a fake Stripe, because the repo expects test keys from the owner. Email stays in the repo's own log mode.

## What to watch for

The Stripe keys must exist as secrets under the expected names. Card payments that finish at Stripe and call back are only partly checked. A new setting the app reads must be added to the recipe, or the boot will fail.

## Why this shape and not another

The aim is a rehearsal as close to the real show as possible. The repo already says what it needs: a Postgres database, a secret for signing logins, and two Stripe test keys. The recipe copies that list instead of adding anything new. When someone later changes the app, the factory can run it, click through it, and show a person what happened.

Login is the clearest example. A real person types a password. A robot cannot do that safely for every run. So the factory writes a login cookie itself, using the same secret and the same fields the app uses. The app cannot tell the difference, and the pages behind login open normally.

## What a reader should know

Three parts are only partly real. Stripe is called with test keys, which is real, but Stripe cannot call back into the sandbox. Email is printed rather than sent. Nothing has been started yet: this round writes the recipe, and the next boot is the first proof.
