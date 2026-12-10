## Start here

A visitor requests `/`. Next.js runs the home page component in `app/page.tsx`. It calls two helpers in `lib/brand.ts`: `appName()` and the new `footerText()`. The result is HTML with a footer at the end.

Two test files cover this. `lib/brand.test.ts` tests the helper. `app/page.test.ts` tests the page.

## lib/brand.ts

This file holds branding helpers. Before, it had only `appName()`, which returns `NEXT_PUBLIC_APP_NAME` or "Ledgerly".

Now it also has `footerText(name: string, now: Date): string`. It returns `${name} ${now.getFullYear()}`. It is a pure function: the date is passed in, so a test can give it any date. `getFullYear()` uses the server's local time zone.

## app/page.tsx

This is the home page. Before, it showed a heading, a tagline and a Sign in link. It was built once at build time, because it had no setting for rendering.

Now it exports `dynamic = "force-dynamic"`, so Next.js renders it on each request. This is needed because the year comes from `new Date()`. It adds `<footer>{footerText(appName(), new Date())}</footer>` after the Sign in paragraph. The heading, tagline and link are unchanged. The footer uses `appName()`, the same source as the heading.

## lib/brand.test.ts

This tests `footerText`. One test checks `footerText("Ledgerly", new Date(2026, 5, 1))` is "Ledgerly 2026". The other checks "Acme" with 2031 gives "Acme 2031", which covers a renamed app and a new year.

## app/page.test.ts

This tests the page. It sets `globalThis.React` first, because the test setup uses the classic JSX transform and needs `React` in scope. It then imports the page, calls `Home()` and walks the returned element tree to find `footer` elements. It expects exactly one, with the text "Ledgerly" plus the current year. It also expects `dynamic` to be "force-dynamic".

The expected name is the literal "Ledgerly", not `appName()`. A run with `NEXT_PUBLIC_APP_NAME` set differently would fail.

## Across files

Order: request, then `dynamic` forces a fresh render, then `appName()` and `new Date()` feed `footerText`, then the footer is added to the HTML. No database, session or Stripe code is touched. No new setting is added.

## How the year is decided

The year comes from the server's clock at the moment of the request. The browser's clock plays no part. `new Date()` is called inside the page component. Because the page is forced dynamic, that call runs on every request and not once at build time.

Next.js decides whether a page is static or dynamic when it builds. A static page is made once and reused. A dynamic page is made per request. Without the `dynamic` export, this page would have been static. The year would then have been fixed on the day of the build. That is the reason for the one-line export, and it is why the spec asks for the build output to show "/" as dynamic.

## Edge cases

If `NEXT_PUBLIC_APP_NAME` is empty or unset, `appName()` returns "Ledgerly", so the footer still reads "Ledgerly 2026". If the app is renamed, say to "Acme", the footer and the heading both change to "Acme". The year rolls over at midnight in the server's time zone, because `getFullYear()` reads local time. A server set to UTC changes year at UTC midnight.

The footer is a plain `<footer>` element with no class or style. In the screenshot it looks like an ordinary paragraph under the Sign in link. No styling was asked for.

## Guardrails

The change adds no console.log, no database query, no money arithmetic and no Stripe or Resend import. The page does not read a secret. The home page guardrail still holds: the heading starts with "Ledgerly" and the Sign in link points to /login, which returned 200 when the verifier fetched it. The health endpoint was checked too and replied ok with the database up.

## Why a helper and not inline code

The footer could have been written inline as a template string in the page. A separate `footerText` in `lib/brand.ts` has one advantage. Vitest here only picks up `.ts` test files in a Node environment. A pure function in `lib/` can be tested directly with any date, as `lib/money.test.ts` already does for money. The page test then needs only to check that the page wires the pieces together.

## What was not tested

The verifier fetched the served home page and saw the footer. It also fetched /login, /invoices and /billing and saw no footer. It checked /api/health and it returned ok.

It did not show the output of `npm run build`, so the "/" route being dynamic (ƒ) is unconfirmed. It did not show an `npm test` run. It did not open signed-in /dashboard or /settings/billing. No test covers the year rolling over on a real clock, and none covers a renamed app on the page itself.

The two new test files run in Node under Vitest. They never start the real server. So they prove the helper and the element tree are right. They do not prove what a browser receives. Only the verifier's fetch shows that.

The screenshot from the builder shows the page at 1280 by 720 only. No narrow or phone-sized view was taken. The footer has no styling, so layout risk is small, but nobody looked.

Finally, the verifier's year check relied on the system clock reading 2026. It did not move the clock to prove the rollover. The rollover rests on the code reading as dynamic and on the `footerText` test with a 2031 date.
