## Start here

This change touches one route and its test. The route is `app/api/health/route.ts`, the HTTP endpoint `GET /api/health`. It asks the database a trivial question (how many invoices exist) through `lib/db`, and replies with a small JSON status document. The test is `app/api/health/route.test.ts`, which sits beside the route and replaces `lib/db` with a stand-in so no real database is needed. The telemetry flag comes from `lib/telemetry` and is not touched.

The host that runs the app, and the person watching it, use this endpoint to decide whether the app is alive. That is why the `ok` field matters: it is the field a monitor reads first.

## app/api/health/route.ts

`GET` has two branches. In the `try` branch the count query succeeded, so the database is reachable. That branch used to return `{ ok: false, db: "up", invoices, telemetry }` with the default status 200. The two fields contradicted each other: the database was up, the status was 200, but `ok` said false. A monitor that reads `ok` would treat a healthy app as broken.

The change replaces the literal `false` with `true` in that branch. Nothing else moves. The `invoices` number is still produced with `Number(rows[0]?.invoices ?? 0)` and the `telemetry` boolean still comes from `telemetryEnabled()`. The `catch` branch, which runs when the query throws, still returns `ok: false`, `db: "down"` and the error message with status 503, because a failed database really is unhealthy.

The existing count query has no `org_id` filter. It is a global liveness count, not tenant data, and the request said to change nothing beyond what the guardrail requires, so it is left as it was.

## app/api/health/route.test.ts

This file was added so the behaviour is pinned. It uses `vi.mock("@/lib/db")` before a dynamic import of `./route`, the same pattern as `app/invoices/export/route.test.ts`. Two tests:

1. The mocked `query` resolves `[{ invoices: "3" }]`. The test expects status 200 and a body whose `ok` is true, `db` is "up" and `invoices` is 3.
2. The mocked `query` rejects. The test expects status 503 with `ok` false and `db` "down", so the fix cannot accidentally turn the failure branch green.

## Seen on the running app

With the sandbox Postgres up, `GET /api/health` answered 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. The full raw response is saved as `files/health-response.txt`. The `invoices` field is numeric and `telemetry` is boolean, as before.

## Why the shape is this small

The guardrail says exactly one thing: when the database answers, the reply is 200 with `ok` true. The route already produced 200 and already reported `db: "up"`, so the only deviation was the literal. Rewriting the handler, adding a second query, or changing the failure response would add risk and review cost with no benefit, and would go beyond the request. The test is the only addition, and it is there so a future edit that flips the literal back is caught by `npm test` instead of by a monitor.

## What was not tested

The database-down case was not exercised on the running app, only in the unit test with a mocked database. No browser was used because the endpoint has no screen. Lint and type checks were not run separately beyond the vitest run of the health tests, which passed (2 tests).
