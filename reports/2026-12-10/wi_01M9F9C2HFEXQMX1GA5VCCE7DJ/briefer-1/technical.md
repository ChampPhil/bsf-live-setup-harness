## Start here

A visitor requests `/`. The home page component in `app/page.tsx` runs on the server. It calls `appName()` and `new Date()`. It passes both to `footerText` in `lib/brand.ts`. The result goes into a footer element. The test file `lib/brand.test.ts` checks `footerText` alone.

## lib/brand.ts

This file holds the app's naming helper. Before, it exported only `appName()`, which returns `NEXT_PUBLIC_APP_NAME` or "Ledgerly".

Now it also exports `footerText(name: string, now: Date): string`. It returns `` `${name} ${now.getFullYear()}` ``. `getFullYear()` gives the four-digit year in the server's local time zone. The function is pure: it takes the date as an argument, so tests can pass any date.

## app/page.tsx

This is the home page, a server component. Before, it showed a heading, a tagline and a Sign in link. Next.js built it once at build time because it had no dynamic setting.

Now it imports `footerText`. It adds `export const dynamic = "force-dynamic"`, which tells Next.js to render on each request. Other pages here, such as `app/dashboard/page.tsx`, use the same line. It also adds `<footer>{footerText(appName(), new Date())}</footer>` after the Sign in paragraph. The heading, tagline and link are unchanged.

## lib/brand.test.ts

New Vitest file. It has two tests. `footerText("Ledgerly", new Date(2026, 5, 1))` must equal "Ledgerly 2026". `footerText("Acme", new Date(2031, 0, 1))` must equal "Acme 2031". Dates use local-time constructors, so they match `getFullYear()`.

## Across files

Order of events: the request arrives, the page renders, the footer text is built, the HTML is sent. No data is stored. No database query is added, so the org_id rule does not apply. The layout in `app/layout.tsx` is untouched, so no other page gets a footer. The only setting involved is the existing `NEXT_PUBLIC_APP_NAME`. No money, Stripe, Resend or `console.log` code is touched.

## How the pieces fit in one request

Follow one visit. A browser asks for `/`. Next.js sees that the home page is marked `force-dynamic`. It does not serve a saved copy. It runs `Home()` now.

Inside `Home()`, `appName()` reads the environment value `NEXT_PUBLIC_APP_NAME`. In the sandbox this is "Ledgerly". If the value is empty, the function falls back to the literal "Ledgerly". Then `new Date()` reads the server clock. Both values go to `footerText`.

`footerText` does one thing: it builds a string. It has no side effects and reads no global state. That is why the unit tests are simple. They never need to fake the clock.

React then renders the section. The heading, tagline and Sign in paragraph come out as before. The footer element comes last, inside the same section. The layout wraps it with the header and the main element, as it does for every page. The captured HTML shows this order: heading, tagline, Sign in paragraph, footer.

## Why the dynamic setting matters

Without `force-dynamic`, Next.js would render `/` once during `npm run build`. The year would then be fixed at the build date. A site built in December would still say that year in January. The setting avoids that.

The cost is that the server renders this page on each visit. The page has no database call and almost no work, so the cost is small. The spec's third check asks that the build output list `/` as dynamic. Nobody ran that check, so the claim rests on the code alone.

## Error and edge cases

If `NEXT_PUBLIC_APP_NAME` is unset or empty, the footer reads "Ledgerly" plus the year. If someone renames the app, the footer follows the new name, because it uses the same `appName()` as the heading.

The year is local to the server. A server set to UTC shows the UTC year. Around midnight on 31 December a visitor in another zone may briefly see a different year from their own calendar. The spec did not ask for any special handling.

No data is added, changed or removed. No migration is needed. No new settings go in `.env.example`.

## What was not tested

Checked by the builder: the served home page HTML contained `<footer>Ledgerly 2026</footer>` after the Sign in paragraph, and `npm test` passed (9 files passed, 1 skipped, two brand tests passed).

Not checked, and no verifier report exists: that clicking Sign in opens the sign-in form, that `npm run build` lists `/` as dynamic, and that `/login`, `/dashboard`, `/invoices` and `/settings/billing` show no footer. No browser picture was taken. No test covers the year changing between requests or the time-zone edge.

The unit tests also do not cover the page itself. They call `footerText` directly. A mistake in how `Home()` passes its arguments would not show in them. Only the builder's page fetch covers that wiring.
