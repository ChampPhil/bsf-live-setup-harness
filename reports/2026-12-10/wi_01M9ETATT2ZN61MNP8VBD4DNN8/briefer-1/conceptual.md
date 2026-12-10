## The problem

Ledgerly is an invoicing app. Someone watching a deployment may want a quick way to ask the app which build is running. Before this change there was nowhere to ask. Asking the app for its build address got "not found".

The new answer must not be public. Every other data route in the app only answers people who are signed in. A build marker that anyone on the internet could read would break that habit.

## The idea

Think of a front desk with a visitor book. The desk will say one fixed phrase, "build 1", but only to someone who is signed in. Anyone else is told "sign in first" and gets nothing more.

The new address works like that desk. It checks who is asking before it does anything else. Then it answers with the fixed phrase or with the refusal.

## How it works, step by step

1. A browser or script sends a GET request to `/api/build-info`. A GET request only asks for information.
2. The route (`app/api/build-info/route.ts`) asks the login library, `getServerSession`, who is calling. This is the first thing it does. The repo's lint rule `ledgerly/session-first` demands this.
3. If the session has no organisation id (`orgId`), the route replies with status 401, which means "not allowed", and the text "sign in first". There is no redirect. The text does not contain the word "build".
4. If there is an `orgId`, the route replies with status 200 and the JSON `{"build":"1"}`. The value is fixed in the code.
5. A test file beside the route (`route.test.ts`) fakes the login library. It checks the no-session case gives 401 and the signed-in case gives 200 with `{"build":"1"}`.

## What we chose not to do

- We did not use `requireUser()`. It sends a visitor to the login page. A data endpoint should answer 401, so scripts can tell they are refused.
- We did not read the build from a setting or from git. The request fixed the value at "1".
- We did not add `/api/version` or any link to the new route. The request said nothing else changes.
- The request text said "not signed in" for the refusal. The CSV export and the agreed plan use "sign in first", so the route copies the export.

## What to watch for

- The value "1" is a constant. If someone wants a real build number later, they must change the route and its test together.
- The route stays behind the sign-in check. The lint rule enforces that, and lint passed.
- Some factory checks were not run. These were: org isolation of invoices, the Stripe payment notice, and send and pay. The verifier marked them `not_checked`. The change touches none of that code, since it adds only two new files, but nobody exercised those paths.
- The verifier's own log shows the signed-in 200 only. The 401 case was captured by the builder, and the unit test also covers it. The verifier's report says it saw the 401 directly.
