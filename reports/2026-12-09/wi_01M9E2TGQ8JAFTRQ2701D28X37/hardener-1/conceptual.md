## The problem

Ledgerly is an invoicing app. Each customer company is an "organisation", and it must only ever see its own invoices. The factory found seven things nobody was guarding. One example: a payment notice from Stripe, the card processor, could mark an invoice as paid even when the customer paid less than the invoice said.

A second example: the code that logs an email took only an invoice number. A wrong number would have touched another organisation's invoice. These slips are easy to make and hard to spot in review.

## The idea

Think of a building with doors that must always be locked. Until now the locks were remembered by habit. Now each door has an automatic check that fails the build when a lock is missing.

Four of the rules are checked by a program that reads the code. Three are checked by using the running app like a person would.

## How it works, step by step

1. A developer writes a database query on invoices without naming the organisation. The code checker fails the change.
2. A developer adds a form action that reads input before checking who is signed in. The checker fails it.
3. Someone writes a money calculation with `/ 100` or `toFixed` outside the one money file. The checker fails it.
4. A page imports Stripe or reads a secret key directly. The checker fails it.
5. For organisation isolation, the Stripe payment notice and sending invoices, the factory's tester signs in and tries the bad cases by hand, then checks the listed results.

Along the way the existing slips were fixed. A payment is now recorded only for a sent invoice paid in full and in the right currency. Paying a draft or paid invoice is refused.

## What we chose not to do

We did not write one check for everything. SQL, sign-in order, money and vendors are different shapes of mistake, so each has its own rule. Behaviour across a whole page flow cannot be read from code, so those three are runtime checks.

We did not try to check database column types or the example settings file with these rules. The factory already has a separate tool for settings files.

## What to watch for

Any new query on invoice data must name the organisation, or be added to the short reviewed list in the lint config. The two exceptions today are the payment webhook and the health check. The health check currently reports `ok: false` even when the database is up. That is an existing bug and is left alone here.
