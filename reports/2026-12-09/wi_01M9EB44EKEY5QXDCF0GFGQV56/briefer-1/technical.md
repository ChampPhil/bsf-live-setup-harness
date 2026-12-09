## Start here

A caller sends `GET /api/health`. The route file `app/api/health/route.ts` runs one database query. It replies with JSON. The test file `app/api/health/route.test.ts` checks the route with a fake database.

The route is marked `force-dynamic`, so it runs on every request.

## app/api/health/route.ts

This file answers the health request. Before, the success branch returned `ok: false` with `db: "up"`. Now it returns `ok: true`.

The `try` block calls `query` from `@/lib/db` for `count(*)` of invoices. It converts the text count to a number and adds `telemetry: telemetryEnabled()`. If the query throws, the `catch` returns `ok: false`, `db: "down"` and the error message, with status 503. That branch is unchanged.

The reason is the owners' guardrail: a healthy database must give 200 with `ok: true`.

## app/api/health/route.test.ts

This new file tests the route. It mocks `@/lib/db` with `vi.mock` and mocks telemetry as off. It then imports `./route` and calls `GET()`.

- Test one: the query resolves `[{ invoices: "3" }]`. The test expects status 200 and exactly `{ ok: true, db: "up", invoices: 3, telemetry: false }`.
- Test two: the query rejects. The test expects 503 and a body with `ok: false` and `db: "down"`.

## Walk-through of one request

Take a host that checks the app every thirty seconds. Before the change, the database is up and holds six invoices. The host sends `GET /api/health`. The route counts the invoices and gets "6" as text. It turns that into the number 6.

The old reply was status 200 and `{"ok":false,"db":"up","invoices":6,"telemetry":false}`. A monitor that reads `ok` sees false and may raise an alarm.

The new reply is status 200 and `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. This is the exact body the verifier saw on the running app. Only the first value differs.

## Why the test mocks things

A mock is a stand-in for a real part. The test replaces the database module with a fake `query` function, so no real Postgres is needed. It also replaces the telemetry helper so the `telemetry` field is always false. The test file loads the route with a dynamic `await import("./route")` after the mocks are set. That order matters: the mocks must exist before the route loads, or the route would pick up the real modules. The `beforeEach` call resets the fake between tests, so one test cannot leak into the next. The repository's other route tests, such as the invoice export test, use the same pattern. Vitest picks the file up because its config includes every `*.test.ts` file.

## Across files

## Order, errors and settings

The order is: query, then success or failure reply. No data, settings or environment variables are added. The `telemetry` value depends on existing telemetry settings.

## What a reviewer should read

The whole production change is one word in one line. Read that line in `app/api/health/route.ts` and confirm the `catch` branch below it still says `ok: false` with status 503. Then read the test file. Check that the second test really rejects the fake `query`, and that it expects the 503 status and the `db: "down"` text. Nothing else in the repository changed, so no other caller, page or setting is affected.

## What was not tested

- The verifier ran the live app with Postgres up and saw 200, `ok:true`, `db:"up"`, `invoices:6`, `telemetry:false`. That covers both acceptance checks.
- The 503 path ran only in the unit test. The live database could not be stopped.
- The sign-in link was checked over HTTP, not by a browser click.
- No tests were removed or skipped.

The unit test cannot prove the real database wiring. The live check does that, and it passed. The count query has no `org_id` filter. The repository rules say every query must be scoped by `org_id`. This query was already like that and the request said to change nothing else, so it is left alone and flagged here for a person to decide.
