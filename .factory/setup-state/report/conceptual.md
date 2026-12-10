## The problem

A checker tried to test paying an invoice. It signed in, opened a sent invoice, and clicked "Pay with card". The page failed with a server error. The app had no Stripe key to use. So nobody could see the customer reach the Stripe payment page. Payment is the main way the product earns its keep, so a sandbox that cannot show it is a weak proof.

## The idea

Think of the sandbox as a rehearsal stage. Most of the cast is real. The database is a real Postgres. Stripe is real, in test mode. Test mode is a Stripe setting where no money moves. A few actors are stand-ins. The email sender prints to a log instead of sending. The Stripe callback is played by a local message that we sign ourselves.

The key never appears in the recipe. The recipe holds only its name. The runner owns the value and hands it to the app when it starts.

## How it works, step by step

1. The runner starts a throwaway Postgres database and prepares its tables.
2. The runner loads demo data. One invoice, INV-1001, is waiting for payment.
3. The runner builds and starts the app. It passes the Stripe test key by name from its secret store.
4. A checker signs in with a session cookie made for the demo user, Alice.
5. The checker opens INV-1001 and clicks "Pay with card". The app asks Stripe for a Checkout session, which is a hosted payment page. It sends the browser there.
6. The checker posts a signed "payment done" message to the app's webhook. That is the address Stripe would call. The invoice then shows as paid.

## What we chose not to do

We did not fake Stripe with a local stub. A real test key exists, and a stub would hide real failures. We did not send real email. A printed log is enough proof that a message was made. We did not write any key value into the recipe, because a recipe is stored in the repository and a key must not be. We also did not shrink the tests or change the app code. The gap was only in how the sandbox was described.

## What to watch for

The recipe depends on two secret names existing in the runner's store. They are the Stripe secret key and the Stripe publishable key. If one is missing, the boot fails and says which. The webhook secret is made up locally, so a call from the real Stripe is never tested. A future change must keep the Stripe client lazy, so pages that never charge need no key. It must also keep the app's own address on port 3000, or the return links break.
