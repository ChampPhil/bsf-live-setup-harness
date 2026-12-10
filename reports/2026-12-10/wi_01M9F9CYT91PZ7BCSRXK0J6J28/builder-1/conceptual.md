## The problem

When Stripe tells our app that a customer paid, nothing is recorded about the message itself. If a payment looks wrong, a person cannot tell whether Stripe's notice ever arrived. For example, an invoice stays "sent" and no one knows if Stripe forgot to call or we ignored it.

## The idea

Think of a mailroom that stamps each genuine letter with its tracking number as it comes in. Only the number is written down, nothing else. The letter is then handled as before.

## How it works, step by step

1. Stripe sends a notice with a signature to the payment-notice handler (`app/api/webhooks/stripe/route.ts`).
2. The handler checks the signature. A missing or wrong one gets a 400 reply and no log line.
3. For a genuine notice, the handler writes one log line, "stripe webhook received" plus the event's id.
4. It then does what it always did: pay the matching invoice for a completed checkout, ignore other types, and reply `{"received":true}`.

## What we chose not to do

We did not log rejected notices, payment results, or ignored types. We did not touch the logging rule. Only the one requested line was added.

## What to watch for

The line deliberately holds only the event id; keep amounts, emails and secrets out of it. The new test enforces that. It uses `console.warn` because the lint rule allows nothing quieter.

## A worked example

Take a customer who pays invoice INV-1001. Stripe sends a notice with the id `evt_123`. Before this change, our server paid the invoice and said nothing. If the invoice later looked unpaid, a person would have no way to learn whether `evt_123` ever reached us. Now the server's log holds one line, "stripe webhook received evt_123". A person can search for it. If the line is there, the notice arrived, and the question moves to what happened next. If it is missing, the problem is on Stripe's side or in the network.

## Why only the id

The log is read by people who may not be allowed to see customer money details. An event id is a reference number. It reveals nothing about who paid or how much, yet it lets anyone look the event up in Stripe's own dashboard. That is the smallest useful thing to write down.

## Why only genuine notices

Anyone on the internet can send a request to this address. If we logged every request, a stranger could flood the log with junk. So the line is written only after the signature proves the notice came from Stripe. Rejected notices already get a clear 400 reply, which is enough.
