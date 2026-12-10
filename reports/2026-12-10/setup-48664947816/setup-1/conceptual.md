## The problem

The factory wants to run Ledgerly the way a person would. Ledgerly is an invoicing app. Someone at a small studio signs in and sends an invoice. A customer then pays it by card.

The last attempt to freeze this recipe was refused. A researcher had written down 33 facts about how the app starts and what it needs. The recipe never said whether it used each fact. The checker would not accept that silence.

## The idea

Think of the recipe as a packing list for a trip. The research notes are advice from a friend. The checker wants a tick or a note beside every piece of advice. A tick means "I took it". A note means "I left it out, and here is why".

The packing list itself was already good. So this round only adds the ticks and notes.

## How it works, step by step

1. The recipe starts a Postgres database, the place where invoices are stored.
2. It builds the app and creates the tables.
3. It adds sample data, including the user `alice@acme.test` and six invoices.
4. It starts the app on port 3000.
5. A sign-in script makes a login cookie, so pages behind sign-in open.
6. The factory clicks through each journey. One journey pays an invoice with a Stripe test key.
7. The new list of ticks and notes sits beside these steps. Thirty-one are ticks and two are notes.

## What we chose not to do

We did not rewrite the recipe. Every step that already worked stays.

We did not add `api.stripe.com` to the list of allowed hosts. The boot already reaches the public internet. Adding it would change the rule for no gain.

We did not use the reset command. It wipes the database, which a fresh sandbox does not need.

## What to watch for

If the owner turns the open network off, Stripe payment will stop working until `api.stripe.com` is added. If the two Stripe test keys are missing from the runner's secrets, the payment journey will fail, and a person must add them. Any later change to the research notes needs a matching line in the recipe.

A reader should know one more thing. The factory trusts this recipe on every later change. A wrong line here would mislead every role that works on the repo. That is why the checker is strict about the list, and why this round stays small and does not guess.
