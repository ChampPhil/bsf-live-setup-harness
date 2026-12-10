## Start here

Two new files carry the whole change. Both live in a new folder, `app/api/build-info`. One is the route. The other is its unit test. No existing file is edited.

The route answers `GET /api/build-info`. It checks the session first. A visitor with no session gets a 401. A signed-in user gets a 200 with the JSON `{"build":"1"}`.

## app/api/build-info/route.ts

This file copies the shape of the CSV export route at `app/invoices/export/route.ts`. That route is the closest existing example of an endpoint that must refuse visitors without redirecting them.

It exports `dynamic = "force-dynamic"`. This stops Next.js from caching the answer. A cached answer could be served to a visitor who has no session.

The `GET` function has a short doc comment. The repo asks for one on every function.

Its first statement calls `getServerSession(authOptions)`. The lint rule `ledgerly/session-first` demands this for every route file. The check happens before anything else runs.

If the session has no `user.orgId`, the route returns a plain 401 response with the text "sign in first". This is the same text the CSV export uses. It does not redirect. The helper `requireUser()` was not used because it redirects to `/login`. A JSON endpoint must answer 401 instead, so a caller can see the refusal.

Otherwise the route returns `Response.json({ build: "1" })`. The value is fixed on purpose. The request asked for a constant. No commit hash, no environment variable and no database read is involved. The status is 200 and the content type is `application/json`.

## app/api/build-info/route.test.ts

This test follows `app/invoices/export/route.test.ts`. It replaces `next-auth` and `@/lib/auth` with `vi.mock`. It then imports the route and calls `GET()` directly.

The first case sets the session to `null`. It expects status 401. It also expects the body not to contain the word "build". This proves that nothing leaks to a visitor.

The second case sets a session with `orgId` 7. It expects status 200. It expects the parsed body to equal `{ build: "1" }`.

## What was checked

`npm test` passes, including the two new cases. `npm run lint` passes, including `ledgerly/session-first` on the new route.

On the running app I sent two requests with curl. With no cookie the answer was 401 "sign in first", with no Location header. With the sandbox's minted session cookie the answer was 200, `application/json`, body `{"build":"1"}`. The capture is in `files/build-info.txt`.

## Why the change is shaped this way

The request said nothing else changes. So the diff holds exactly the route and its test. No shared helper was pulled out of the CSV export, because that would edit a file the request did not name.

The 401 body is plain text, not JSON. This matches the CSV export, so both routes refuse visitors in the same way. A caller checking the status code sees the same behaviour from either route.

The test mocks only what the route imports. The route imports next-auth and the auth options and nothing else, so no database or vendor mock is needed. That keeps the test fast and free of network access.

## What was not tested

I did not open the home page, `/dashboard`, `/invoices` or the CSV export in a browser. No code they use was changed, so I did not expect any difference. I did not test a session that is signed in but lacks an org.
