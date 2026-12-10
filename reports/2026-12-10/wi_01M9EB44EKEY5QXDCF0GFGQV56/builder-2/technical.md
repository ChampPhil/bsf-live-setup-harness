## Start here

Three parts are involved. The route handler `app/api/health/route.ts` answers `GET /api/health`. It asks the database helper `lib/db` how many invoices exist, and asks `lib/telemetry` whether telemetry is on. The test file `app/api/health/route.test.ts` sits beside the route and replaces the database helper with a stand-in so it can run without a database. Callers of the endpoint are the hosting platform and the person watching the app; they only read the JSON reply and its status code.

## What changed, file by file

### app/api/health/route.ts

The `GET` function has two branches. In the `try` branch it runs `SELECT count(*)::text AS invoices FROM invoices` and, when the database answers, builds a JSON reply with the fields `ok`, `db`, `invoices` and `telemetry`. Before this change, `ok` was written as the literal `false` in that success reply, even though `db` said `"up"` and the status was 200. The two fields contradicted each other, and anything that looks at `ok` (the host's liveness probe, a person reading the output) concluded the app was unhealthy when it was fine. The change replaces that one literal with `true`. Nothing else in the line moves: `invoices` is still the count converted with `Number(...)` (0 when no row comes back), and `telemetry` is still `telemetryEnabled()`.

The `catch` branch is untouched. When the query throws, it still replies with status 503 and `{ ok: false, db: "down", error: <message> }`. That is the correct unhealthy reply, so the fix is intentionally only the success literal. I also left the count query as it is. It is not scoped by `org_id`. It is a whole-app liveness count. The request said to change nothing beyond the guardrail. Widening the change would be an unrequested edit.

### app/api/health/route.test.ts

This file locks the behaviour in. It uses `vi.mock("@/lib/db", ...)` before a dynamic import of `./route`, the same pattern as `app/invoices/export/route.test.ts`. One test makes the mocked `query` resolve `[{ invoices: "3" }]` and expects status 200 and a body equal to `{ ok: true, db: "up", invoices: 3, telemetry: ... }`. A second test makes `query` reject and expects status 503 with `ok` false and `db` "down". The first test would have failed before the change, because `ok` was false.

The practical effect is small but real. A reader of the JSON no longer has to know that one field is wrong. The status code, the `db` field and the `ok` field now all agree with each other. A later reader of the test file also gets a written statement of the rule, so a future edit that flips the value again will fail a test straight away.

## Observed on the running app

With the sandbox Postgres up, `GET /api/health` replied `200` with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. The full response with headers is saved as `files/health-response.txt` and recorded as evidence for the `ledgerly-api` surface. The `invoices` field is numeric and `telemetry` is boolean, as before.

## What was not tested

I did not run the unit tests in this session. I did not stop the database to watch the 503 reply on the live app; that branch is unchanged and covered only by the mocked test. No browser pages are involved, so no screens were checked.
