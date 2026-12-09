## The problem

The home page of Ledgerly greets visitors with a heading and one line of explanation beneath it. That line was a feature list: send invoices, take card payments through Stripe, see what is owed. The person who owns the product wanted it reworded to speak to the outcome instead: invoices that get paid, without the chasing. The old wording also named a payment vendor on the front page, which a first-time visitor does not need to know.

## The idea

Replace the one sentence and leave everything else alone. The new line is "Invoices that get paid, without the chasing." It sits in the same place. That is directly under the "Ledgerly: invoices that get paid" heading, and the Sign in link below it is untouched, so a visitor can still reach the sign-in page.

## How it works, step by step

1. A visitor opens `/`.
2. The home page component renders a heading, the descriptive paragraph, and a paragraph containing the Sign in link.
3. The descriptive paragraph now contains the new sentence instead of the old one.
4. Clicking Sign in goes to `/login`, as before.

There is no data, no setting and no logic behind the sentence; it is fixed text in the page.

## What we chose not to do

We did not change the heading, even though its wording and the new tagline overlap ("invoices that get paid" appears in both). The request named only the line under the heading, and the home-page guardrail requires the heading to keep starting with the brand name. We did not add a test: the project's test runner only handles node-side files and cannot render a page, so adding one would mean adding tooling for a one-line copy change. We also did not touch any other page that describes the product.

## What to watch for

The heading and the new tagline say nearly the same thing ("invoices that get paid"), so the page reads slightly repetitively. That is a copy decision for the product owner, not a defect in the change. A reviewer should know what was confirmed. I confirmed the new text in the served page and in a screenshot. I did not confirm by eye that Sign in lands on the login page. The link target in the page is unchanged.

If the owner later wants different wording, the fix is the same one-line edit in `app/page.tsx`. Nothing else depends on this sentence, so a later change cannot break another page or a test. That is the main reason this change is safe to approve quickly.
