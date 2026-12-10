## Start here

Three files change. One file gets a small helper. The helper builds the footer text. That file is `lib/brand.ts`. `lib/brand.test.ts` is a new test file for that helper. `app/page.tsx` is the home page, and it now shows the footer. No other page, layout or setting is touched.

## lib/brand.ts

This file already held `appName()`, which returns the product name. I added `footerText(name, now)` beside it. It takes a name and a `Date`. It returns the name, a space, and the four-digit year of that date. It has no side effects and reads no clock of its own. That keeps it easy to test, because a test can hand it any date. The caller supplies the current date.

## lib/brand.test.ts

This is a new test file. It follows the style of `lib/money.test.ts`. The first test checks that a date in 2026 gives "Ledgerly 2026". The second test uses the name "Acme" and a date in 2031. It proves that a renamed app and a new year both flow through. Both tests use local-time dates, so they do not depend on the machine's time zone.

## app/page.tsx

The page now imports `footerText` next to `appName`. It adds a `<footer>` after the sign-in paragraph. The footer calls `footerText(appName(), new Date())`. Using `appName()` keeps the footer in step with the heading and the layout.

The page also exports `dynamic = "force-dynamic"`. This is the same setting other pages here already use. Without it, Next.js builds the home page once, at build time. The year would then be frozen at the build date. With it, the page renders on each request, so the year is always current.

## Why this shape

The year must be right on the day someone visits. A plain constant would go stale. A call to `new Date()` buried in a helper would be hard to test. So the helper takes the date as an argument. The page owns the one call to the clock. This split is small, but it means the test never depends on the real date. It also means the helper can be reused if another page ever needs the same line.

## Rendering mode

Next.js 15 decides at build time whether a page can be prebuilt. A page with no request-specific input is prebuilt. The home page had no such input. So it was prebuilt, and any year inside it would have been baked in. The `force-dynamic` export tells Next.js to render the page on every request. The dashboard page already uses this export, so I copied the pattern rather than invent another.

## Rules I kept

Money handling, `org_id` scoping and the Stripe and Resend rules do not apply. The page calls nothing outside `lib/brand.ts`. No `any` was used. No new setting was added.

## What I checked

`npm test` passes, including the two new tests. The running app returned `<footer>Ledgerly 2026</footer>` in the home page HTML. That output is saved as evidence.

## What was not tested

I did not run `npm run build` to read the route table, so I did not see the "/" route marked dynamic. I did not take a screenshot or record a video. I did not open the login, dashboard, invoices or billing pages. They are not edited, but I did not look at them.
