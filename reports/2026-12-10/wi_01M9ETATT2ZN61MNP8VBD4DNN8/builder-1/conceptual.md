## The problem

Someone asked for a small web address on the app that tells a signed-in person which build they are using. Before this change, that address did not exist, so asking for it gave a "not found" answer. The request was narrow. It asked for a fixed answer, a sign-in requirement, and a test. Nothing more.

## The idea

Add one new address that answers with the number "1" to signed-in people and refuses everyone else. The refusal is a plain "sign in first" message with an error status. It is built the same way as the CSV export that already exists, so a reader who knows one route already knows this one.

## How it works, step by step

1. A request arrives at `/api/build-info`.
2. The route asks the sign-in library who the visitor is. This is always the first thing it does, and the repository's lint rule enforces that.
3. If the visitor is not signed in, the route stops. It replies 401 with "sign in first". It does not send them to the login page.
4. If the visitor is signed in, the route replies 200 with the JSON `{"build":"1"}`.
5. A unit test covers both outcomes, so a later change that breaks either one fails the build.

## What we chose not to do

- We did not use the helper that redirects to the login page. A program calling this address wants a status code it can read, not a page to follow.
- We did not read a real build number or commit hash. The request fixed the value at "1".
- We did not add a link to it from any page.
- We did not touch the separate, open `/api/version` work, which has no sign-in and a different answer.

## What to watch for

This is a very small change, and its risk is low, because it reads no data and writes none.

The number "1" never changes. If someone later expects it to track real releases, that needs a new request. The 401 text matches the CSV export, not the wording first quoted in the summary. Nothing on screen changes, so there is nothing to see in a browser.

A reviewer should also know that the lint rule and the tests together guard the sign-in check. If someone moves the check below other work, lint fails. If someone removes it, the first test fails. Both safety nets ran clean here.
