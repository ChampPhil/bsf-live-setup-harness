## The problem

Ledgerly is an invoicing app. Each customer company is an "organisation", and it must only ever see its own invoices.

Picture a person from organisation 1 who guesses the number of an invoice that belongs to organisation 2. Today the app mostly stops them. But "mostly" rests on every developer remembering a rule each time they write code.

Some code did not follow the rule. Two database calls, one that logs an email and one that records a payment, only looked at an invoice's id. They did not check whose invoice it was.

The payment path had a worse gap. When the payment company (Stripe) tells the app "this invoice was paid", the app marked it paid without comparing the amount. A short payment could close an invoice that was still owed. The "Pay" button also never checked the invoice's status, so a draft or already paid invoice could be sent to checkout.

Finally, some money code used decimal arithmetic (dividing by 100, rounding with a decimal helper). That can drift by a cent. And one page imported the Stripe library although pages must never do that.

## The idea

Think of a building with a rulebook and a guard. Until now the rulebook was a page of text. People had to remember it.

This change turns the rulebook into automatic checks that run on every change, and it fixes the places that already broke the rules. It also adds spot checks where someone really uses the running app and tries to break in.

Seven rules were proposed. Four are enforced by a code-reading tool. Three are enforced by driving the live app. Along the way, the code that already broke those rules was fixed.

## How it works, step by step

Take the payment example from the start.

1. Stripe sends a signed "payment completed" notice to the app's webhook. A webhook is a web address that another service calls to report an event. The route now also passes the notice's currency along.
2. The function that records payments (`recordPayment`) now inserts a payment row only when the invoice is `sent`, the amount equals the invoice's amount, and the currency matches. Otherwise it stops and changes nothing.
3. If a row was inserted, the invoice is marked paid. Stripe repeating the same notice inserts nothing, so nothing changes twice.
4. When someone presses "Pay with card", the action now refuses unless the invoice is `sent`.
5. Logging an email now takes the organisation too, and only writes a row if the invoice belongs to it.
6. Four custom lint rules check the code on every change. Lint is a tool that reads code and flags rule breaks. They flag SQL without `org_id`, server actions that do not check the session first, float money maths, and Stripe or Resend use outside `lib/`.
7. Three runtime rules describe what a tester must do in the running app, and what must be true after.

## What we chose not to do

The payment check could have sat in the webhook route. It sits in the database statement instead, so a check and the update cannot disagree.

`recordPayment` was not given an `org_id`. The webhook has no signed-in user. It is on a short, named exception list in `eslint.config.mjs`, together with the health check.

The `.env.example` part of the sixth proposal is not enforced by any new rule. The lint rule covers imports and secret reads only. A reviewer must still check new settings by eye.

The "money columns stay integer" part of the fifth proposal also relies on reviewers reading migrations. No tool checks it.

## What to watch for

The lint rules read text patterns. A SQL string built in an unusual way, or an org taken from somewhere odd, could slip past them. They are a net, not a proof.

The exception list is a promise. Anything added to it skips the org check, so each addition deserves a real review.

The verifier drove the app and saw four runtime rules hold. It could not see a real Stripe checkout page, because the test setup has a placeholder key. It saw only that the pay action reached Stripe for a sent invoice.

The verifier says the static rules pass because lint exits clean. It did not show a lint run catching a deliberately bad example. Treat "catches violations" as claimed, not seen.

A second send fails with a server error (HTTP 500) rather than a friendly message. It is safe, but the person sees a crash page.
