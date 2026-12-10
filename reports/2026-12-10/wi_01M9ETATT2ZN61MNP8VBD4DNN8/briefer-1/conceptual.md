## The problem

The app had no way to ask "which build is this?" over the web. Someone who asks for that address today gets a "not found" reply. The request was for a small answer, available only to people who are signed in.

Other data addresses in this app already refuse visitors who are not signed in. A new one that forgot to do that would be a gap.

## The idea

Think of a door with a guard. The guard checks your badge first. No badge, and you hear "sign in first". With a badge, you get a small card that reads build 1.

The card is fixed. It does not read any setting or file.

## How it works, step by step

1. A browser asks the app for the address `/api/build-info`. This is a route, meaning a web address that answers with data instead of a page.
2. The route function `GET` first asks the login library, `getServerSession`, who the visitor is. That answer is the session.
3. If the session has no organisation id (`orgId`), the route replies with status 401 and the text "sign in first". It does not redirect to a login page. A data endpoint should say "no", not send the caller elsewhere.
4. If there is an `orgId`, the route replies with status 200 and the JSON `{"build":"1"}`.
5. Two unit tests, in `route.test.ts`, pretend to be each visitor. They replace the login library with a fake, so they need no real login.

The verifier saw both outcomes on the running app. It saw a signed-in 200 with `{"build":"1"}` and an anonymous 401 with no redirect.

## What we chose not to do

We did not use `requireUser()`. It redirects to the login page, which is wrong for a data endpoint.

The request said "not signed in" in one place. The CSV export and the agreed details use "sign in first", so that text was used.

The build value is fixed at "1". There is no `/api/version` route and no link to the endpoint. Nothing else changes.

## What to watch for

The value "1" is a constant. If someone later expects it to follow real releases, it will need a source.

A lint rule, `ledgerly/session-first`, requires the session check to be the first statement in each route. Keep it first.

Not seen in the app: the org-scoped invoice journeys, the payment webhook and send/pay. The CSV export and `/dashboard` were not opened either. The diff touches none of that code, but that is reasoning, not observation.
