## The problem

Ledgerly is an invoicing app. Each customer company is an organisation, and each must see only its own invoices.

Picture a clerk at Acme who types the id of a Globex invoice into the address bar. Nothing in the repository checked, from end to end, that they would be refused.

Other gaps were similar. A Stripe payment notice for less than the invoice total could still close the invoice. Pressing pay on a draft or already paid invoice could start a charge. Some database writes took only an invoice id, with no organisation named.

The factory is the set of automated helpers that check each change against written rules. It had no rules for any of this.

## The idea

Think of a building with a few locked doors. Until now the doors were locked by habit. This change adds a guard who tries every door on each change.

Some guards read the code (a lint tool flags a bad pattern). Others use the running app, as a visitor would, and see whether the door holds.

Where a door was found open, it is shut in the same change.

## How it works, step by step

1. Follow the Acme clerk. They open the invoice list. The app asks only for rows of their organisation.
2. They open an invoice id from Globex. The app answers "not found" and shows nothing about it. The verifier saw this.
3. They forge the hidden id field on a Send form. The invoice stays a draft and no email is logged. The verifier saw this too.
4. Now a payment. Stripe sends a notice after checkout. The code inserts a payment only if the invoice is sent and the amount and currency match. Otherwise it does nothing.
5. The invoice is marked paid only when that payment row was really added. A repeated notice adds nothing.
6. Pay and send are limited by status. Send works only from draft. Pay works only for a sent invoice.
7. Four lint rules now guard the code itself. One demands an organisation in every query on org data. One demands a session check first in actions and routes. One bans float money maths outside the money helper. One bans Stripe and Resend use outside `lib/`.
8. Three app-run checks repeat the Acme walk-through, the payment notice cases and the send/pay cases on later changes.

Two stray things were cleaned up. The dashboard page no longer imports Stripe. The CSV export no longer divides by 100 and calls `toFixed`; it uses a new money helper.

## What we chose not to do

The payment path has no organisation in its query. The notice comes from Stripe, not a signed-in person. It is on a short reviewed list instead.

The request also asked for a check that new settings appear in `.env.example`, and a check on migration columns. The diff has neither. `baselines.json`, where known breakages could be recorded, is untouched. Nothing was recorded as left broken.

## What to watch for

The four lint rules are only proven by reading the code. The verifier's report does not show lint results, so run lint before trusting them.

The checkout redirect for a sent invoice was never seen, because the sandbox Stripe key is a dummy.

The reviewed list for the org rule names two functions, `recordPayment` and `GET`. Any later function with those names is exempt. Keep the list short.

A future change to `lib/invoices.ts` must update the invoice-number proof too.
