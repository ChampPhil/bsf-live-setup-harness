## The problem

The app had no way for a signed-in user, or a script acting for one, to ask which build it was talking to. Asking for the build-info address returned a "not found" error, because nothing lived there. The request was for a small endpoint that answers that question. It must be limited to people who are signed in, the same way the other routes are.

## The idea

Add one address that returns a fixed small answer saying the build is "1". Put a session check in front of it, so a visitor without a session is turned away. The route is deliberately tiny. It exists to prove the pattern: sign-in check first, then a small JSON answer.

## How it works, step by step

1. A request arrives at `/api/build-info`.
2. The route asks next-auth for the current session. This is the very first thing it does, as the project's lint rule requires.
3. If the session has no organisation attached, the route stops. It answers 401 with the words "sign in first". It does not send the visitor to a login page.
4. If there is a session, the route answers 200 with `{"build":"1"}` as JSON.
5. A unit test covers both outcomes, with the session lookup replaced by a stand-in.

## What we chose not to do

We did not read a real build number, commit hash or environment value. The request fixed the value at "1", so it is a constant. We did not add a link to the endpoint from any page. We did not touch the separate `/api/version` work, which has no sign-in and returns a different key. We did not use `requireUser()`, because it redirects to the login page. A redirect is the wrong answer for a JSON endpoint, because a program calling it would follow the redirect and receive an HTML page.

## What to watch for

The 401 text is "sign in first", matching the CSV export, rather than the "not signed in" wording that appeared in the request summary. If someone expected different text, that is the one thing to change.

The route is marked as always dynamic. Removing that line could let a response be cached and shown to the wrong visitor.

Because the value is fixed, the endpoint does not say anything true about a real deployment yet. If a real build number is wanted later, that is a separate change. Nothing else in the app changed, so existing pages and the CSV export should behave as before.
