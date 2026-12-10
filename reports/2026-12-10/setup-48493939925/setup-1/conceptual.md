# Conceptual breakdown

## The problem

The factory tried to prepare Ledgerly, an invoicing app, so that automated helpers could work on it. Two helpers then reported a gap. They could not see what happens when a person clicks "pay" on an invoice. The pay button needs a real Stripe test key, and the dummy key made it fail.

The setup also failed once for a plain reason. The notes written by the researcher listed 31 facts. The recipe did not say what it did with each one.

## The idea

Think of the recipe as a packing list for a small test kitchen. It names the stove, the pantry and the ingredients. A helper can walk in and cook without asking anyone.

The pantry holds real test ingredients where they exist. For payments that means Stripe's test mode, which moves no money. Where a real ingredient cannot be used, the list says so.

## How it works, step by step

1. The factory installs the app's packages and builds it.
2. It starts a throwaway Postgres database and fills it with a demo studio and six invoices.
3. It starts the app and signs in as the demo user, alice, with a ready-made login.
4. A helper opens invoice INV-1001 and clicks pay. The app asks Stripe, using the test key, for a checkout page. The browser lands there.
5. Stripe cannot call back into the sandbox. So the helper posts a signed "payment done" message by hand, and the invoice shows as paid.
6. Each of the 31 research facts now has a line saying it was followed, or why it was not.

## What we chose not to do

We did not write a fake Stripe. The researcher showed that Stripe's own test mode does the job. A fake would hide real errors.

We did not send real email. The app has a log mode that prints the email, which is enough to prove the send button works.

## What to watch for

The recipe relies on two secret names being present in the factory settings. If either is missing, the build or the pay journey fails. Someone must set them.

Webhook delivery and real email are not proven here. A future change to either would need its own check.

## A note on honesty

The recipe also says what it cannot prove. Real Stripe webhooks and real Resend mail are listed as not exercised. A helper reading the recipe will not be told that the sandbox can do something it cannot. That keeps later reports about the app trustworthy.
