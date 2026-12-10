## Start here

The change adds one API route and one test. Nothing existing is edited.

A request enters at `GET /api/build-info`. Next.js maps the folder `app/api/build-info/` to that URL. The route file asks next-auth (the login library) for the session. It then returns either a 401 refusal or a 200 JSON reply. There is no database call, no Stripe call and no setting involved.

- Open `app/api/build-info/route.ts` for behaviour.
- Open `app/api/build-info/route.test.ts` for the checks.

## app/api/build-info/route.ts

This file answers the request. Before the change the URL gave a 404, because no file existed.

`export const dynamic = "force-dynamic"` tells Next.js to run the route on every request. It must not cache a reply, because the answer depends on who is calling.

`GET()` has a doc comment, as the repo's style asks. Its first statement is `await getServerSession(authOptions)`. `authOptions` comes from `@/lib/auth`. The lint rule `ledgerly/session-first` requires this ordering.

The next line checks `session?.user?.orgId`. If it is missing, the route returns `new Response("sign in first", { status: 401 })`. This copies the CSV export at `app/invoices/export/route.ts`. If it is present, the route returns `Response.json({ build: "1" })`. That gives status 200 and a JSON content type.

The route does not use `requireUser()`, because that redirects to `/login`. The route does not use the org id for any query, so the `org_id` query rule does not come into play. There is no `any` and no `console.log`.

## app/api/build-info/route.test.ts

This file is the unit test. It uses vitest (the test runner). It is new.

It replaces `next-auth` and `@/lib/auth` with fakes, using `vi.mock`, as `app/invoices/export/route.test.ts` does. The mocked `getServerSession` is a `vi.fn()` that each test controls. It is reset before each test.

Test one gives it `null`. It expects status 401 and a body that does not contain "build". Test two gives it `{ user: { orgId: 7 } }`. It expects status 200 and a body equal to `{ build: "1" }`. The route is imported after the mocks, using a top-level `await import("./route")`, so the mocks apply.

## Why these two files and no more

The request said nothing else changes. So no layout, page, link, library file or setting is touched. The route needs no helper in `lib/`, because it only reads the session and returns a constant. The guardrails that cover money, database queries and vendor calls do not apply to a file that does none of those things.

The test sits beside the route, as `app/api/health/route.test.ts` sits beside its route. Vitest finds every `*.test.ts` file by pattern, so `npm test` picked it up with no config change. The verifier confirmed that the diff touches no existing test or test config.

## Across files

Read the flow in this order: request, session check, then reply. The refusal happens before any data is produced. There is no middleware in the repo, so this route's own check is the only gate. No new environment variable, data or migration is involved.

## What was not tested

- Verified by the verifier: signed-in 200 with JSON `{"build":"1"}` (`curl.log`), `npm test` (9 files pass, 20 tests; the build-info file has 2) and `npm run lint` clean. The `/`, `/dashboard`, `/invoices`, `/invoices/export` and `/login` pages still answered 200, and the export still sent a CSV.
- The 401 status with no `Location` header was shown in the builder's capture. The verifier's saved log does not contain it.
- Not checked: invoice org isolation, the Stripe webhook, and send and pay. Those code paths are untouched.
- One integration test file (`lib/invoice-repo.int.test.ts`) was skipped. That was already so before this change.
- The home-page sign-in link was checked over HTTP, not by a browser click.
