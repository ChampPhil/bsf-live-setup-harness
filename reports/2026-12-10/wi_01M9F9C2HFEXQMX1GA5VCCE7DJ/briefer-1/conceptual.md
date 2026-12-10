## The problem

A visitor opens the home page of Ledgerly, an invoicing app. They see a heading, a tagline and a Sign in link. The page ends there.

The request was to add one small line at the bottom, such as "Ledgerly 2026". It names the app and shows the current year. Nothing else on the page or the site should change.

## The idea

Think of a printed letter with a date stamp. The stamp is pressed when the letter is sent, not when the paper was made. The footer works the same way. The year is worked out each time someone asks for the page.

If the page were made once, ahead of time, the year would be stuck at the year of that day. In January it would still show last year.

## How it works, step by step

1. A visitor asks for the home page (`app/page.tsx`).
2. The page is marked `dynamic = "force-dynamic"`. This tells Next.js, the web framework, to build the page fresh for every visit.
3. The page asks `appName()` in `lib/brand.ts` for the app's name. It returns the setting `NEXT_PUBLIC_APP_NAME`, or "Ledgerly" if that is not set.
4. The page passes that name and the current date to a new helper, `footerText(name, now)`. It returns the name, a space and the four-digit year.
5. The page puts the result in a `<footer>` element after the Sign in paragraph.
6. The visitor sees "Ledgerly 2026".

The verifier fetched the page from a running app. The footer came straight after the Sign in link and held only "Ledgerly 2026". The same fetch showed no footer on /login, /invoices and /billing.

## What we chose not to do

We did not put the footer in the shared layout. That would show it on every page, and the request said to change nothing else.

We did not leave the page static. A static page would freeze the year at build time.

## What to watch for

The home page is now built on every visit. That costs a little work per request, and it is a small page.

Some promised checks have no evidence. The spec asked for the build output to list "/" as dynamic. The verifier did not show it. The spec also asked for an `npm test` run and for signed-in /dashboard and /settings/billing pages to be checked. The verifier looked only at /login, /invoices and /billing, and did not show a test run. Its report says only that no tests were removed or skipped.

The page test (`app/page.test.ts`) expects the literal text "Ledgerly". If a test run sets `NEXT_PUBLIC_APP_NAME` to another name, that test fails.

The other guardrails (invoice queries, payment notices, sending invoices) are not touched. The verifier marked them not affected, and the diff agrees. The home page check and the health check both held.
