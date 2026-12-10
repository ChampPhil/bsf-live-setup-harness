## Start here

Two new files sit in one new folder, `app/api/build-info`. `route.ts` is the endpoint. `route.test.ts` is its unit test. Nothing else in the repository changes. The endpoint reuses the sign-in helper in `lib/auth.ts` and copies the shape of the CSV export route.

## app/api/build-info/route.ts

This file defines `GET`. It first sets `dynamic` to `force-dynamic`, so Next.js never caches the answer. A cached answer could show a signed-in reply to a visitor.

The first statement in `GET` is `getServerSession(authOptions)`. The repository's lint rule `ledgerly/session-first` requires this for every route file. The session check must come before any other work.

If the session has no `user.orgId`, the route returns a plain 401 with the text "sign in first". That is the same text the CSV export uses. I did not use `requireUser()`. It redirects to `/login`, and a JSON endpoint should answer with a status code, not a redirect.

If there is a session, the route returns `Response.json({ build: "1" })`. The value is fixed on purpose. It reads no environment value and no commit hash.

The route touches no money, no database query, and no Stripe or Resend call. So the org scoping and money rules do not apply here.

## app/api/build-info/route.test.ts

The test copies the pattern of `app/invoices/export/route.test.ts`. It mocks `next-auth` and `@/lib/auth` with `vi.mock`. Then it imports the route and calls `GET()`.

Case one: the session is `null`. The test expects status 401. It also expects the body not to contain "build".

Case two: the session is `{ user: { orgId: 7 } }`. The test expects status 200 and a JSON body equal to `{ build: "1" }`.

## Why the shape is this way

The route is deliberately tiny, with no helper functions and no shared module. The repository's other routes are written the same way, so a reviewer can compare them line by line. Every statement has a job. The import of `authOptions` feeds the session call. The `dynamic` export prevents caching. The two returns are the two outcomes in the spec. The doc comment follows the repository habit that functions carry one.

## How a request flows

A request reaches the Next.js app router, which matches the folder name `build-info` under `app/api` to the new route file. There is no `middleware.ts` in this repository, so no earlier layer checks sign-in. The route itself is therefore the only gate. That is why the session check must be correct and must come first. The reply carries no cookies and sets no headers beyond the defaults for JSON or plain text.

## Checked

- The new test passes, with 2 cases.
- `npm run lint` finishes clean, including the session-first rule.
- On the running app, a signed-in request returned 200, `application/json` and `{"build":"1"}`.
- On the running app, a request with no cookie returned 401 and no redirect.
- `/invoices/export` still returned 200 for the signed-in test user.

## What was not tested

- I did not run the full `npm test` suite, only the new test file.
- I did not click through the home page, `/dashboard` or `/invoices`. No code on those pages changed.
- I did not check the response headers for a `Location` header by hand beyond reading the raw 401 reply, which had none.
