## Start here

One request enters at the web address `/api/build-info`. Next.js, the web framework, runs the `GET` function in `app/api/build-info/route.ts`. That function calls `getServerSession` from `next-auth`, the sign-in library, using `authOptions` from `lib/auth.ts`. It then returns either a 401 or a 200. A test file beside the route covers both outcomes.

Open `route.ts` for behaviour. Open `route.test.ts` for the checks.

## app/api/build-info/route.ts

This file answers requests for the build marker. It did not exist, so the path returned 404.

`export const dynamic = "force-dynamic"` tells Next.js never to cache the answer. Caching could serve one visitor's answer to another.

`GET` is `async` and carries a one-line doc comment. Its first statement is `const session = await getServerSession(authOptions)`. The lint rule `ledgerly/session-first` requires this.

The next line returns `new Response("sign in first", { status: 401 })` when `session?.user?.orgId` is missing. The `?.` stops a crash when the session is `null`. Otherwise it returns `Response.json({ build: "1" })`, which is status 200 with a JSON content type.

This copies the CSV export route at `app/invoices/export/route.ts`. It does not use `requireUser()`, which redirects.

## app/api/build-info/route.test.ts

This file tests the route with Vitest, the test runner. It sits beside the route like the export's test.

`vi.mock` replaces `next-auth` and `@/lib/auth` with fakes. `getServerSession` becomes a `vi.fn()` that each test controls. `beforeEach` resets it. The route is loaded with a dynamic `import("./route")` after the mocks are set.

Case one returns `null` from the fake. It expects status 401 and a body without the word "build". Case two returns `{ user: { orgId: 7 } }`. It expects status 200 and `{ build: "1" }`.

## Why the order matters

The session check comes before anything else on purpose. If the route built its answer first, a future edit could leak data before the check ran. Putting the check first means a visitor without a session never reaches any code that builds a reply. The guardrail "Server actions and routes check the session first" states this, and lint enforces it on every `route.ts` except health, sign-in and the Stripe webhook.

The 401 body is plain text, not JSON. That keeps the word "build" out of the refusal, which the second acceptance check and the first unit test both look for. The reply also carries no `Location` header, so a client is never sent to another page.

The fixed value is the string `"1"`, not the number 1. The acceptance check asks for exactly `{"build":"1"}`, and the unit test compares with `toEqual`, which would fail on a number.

## Across files

Order of events: session check, then either 401 or 200. Nothing is read from a database. There is no environment variable, no money and no vendor call. No existing file changed.

## Acceptance checks and what showed each

The first check (signed in gets 200, JSON, exact body) holds. The verifier requested the address with the test session cookie and saw 200 with `{"build":"1"}`. The builder's capture also shows the `application/json` content type.

The second check (no cookie gets 401, no `Location`, no "build") holds. The verifier saw 401 with "sign in first". The builder's capture shows only a content-type header, with no redirect.

The third check (`npm test`) holds. The verifier reports two cases in `route.test.ts` and 20 tests passing in total. No existing test was skipped or removed.

The fourth check (`npm run lint`) holds. The verifier reports lint clean, which includes the `ledgerly/session-first` rule.

The fifth check (other pages behave as before) is only partly seen. The home page heading, its sign-in link and `/api/health` were checked. `/dashboard`, `/invoices` and the CSV export download were not opened.

## What was not tested

The verifier ran the whole suite (20 tests passed) and lint (clean). It also made live requests: signed in gave 200 `{"build":"1"}`, and anonymous gave 401 with no redirect. The builder's curl output shows the JSON content type.

The home page and sign-in link were checked, and so was `/api/health`. The three guardrail journeys for org-scoped invoices, the payment webhook and send/pay were marked not checked. The CSV export download and `/dashboard` were not opened in the app. No guardrail proof covers this code, and no proof changed.
