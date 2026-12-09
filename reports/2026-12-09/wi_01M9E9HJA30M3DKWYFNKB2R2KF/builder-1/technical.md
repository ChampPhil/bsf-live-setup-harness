## Start here

The health endpoint is a single route handler, `app/api/health/route.ts`. It exports one function, `GET`, which asks the database for the number of rows in the `invoices` table and then replies with a small JSON document. It reaches the database only through `query()` in `lib/db.ts`, and reads the telemetry flag through `telemetryEnabled()` in `lib/telemetry.ts`. The pull request touches this one route and adds one test file beside it, `app/api/health/route.test.ts`. Nothing else is changed: no docs, no configuration, no other route.

The route has two branches. If the query succeeds, it answers with the default status 200 and a body of the shape `{ ok, db: "up", invoices, telemetry }`. If the query throws, it answers 503 with `{ ok: false, db: "down", error }`. The fault was in the first branch.

## What changed, file by file

### `app/api/health/route.ts`

In the success branch the object passed to `Response.json` had `ok: false` hardcoded. The literal is now `ok: true`. That is the whole edit: one word on one line. The status code stays at the default 200, the `db: "up"` field is unchanged, `invoices` is still `Number(rows[0]?.invoices ?? 0)`, and `telemetry` is still whatever `telemetryEnabled()` returns.

Why this is correct: the guardrail the owners agreed says that when the database answers, the endpoint replies 200 with `ok` set to true. The host and anyone watching the app read `ok` to decide whether the app is alive, so a healthy app that says `ok: false` is read as broken. The catch branch was deliberately left alone. The guardrail says nothing about the down case, and 503 with `ok: false` and `db: "down"` is already the sensible reply there, so changing it would go beyond what was asked.

### `app/api/health/route.test.ts` (new)

This follows the pattern in `app/invoices/export/route.test.ts`. Dependencies are replaced with `vi.mock`. Then `./route` is imported after the mock is in place. That lets `GET()` run without starting a server.

Only `@/lib/db` is mocked. `query` is the only database call the route makes. `telemetryEnabled` stays real. So the test asserts only that `telemetry` is a boolean.

Two tests:

1. The first mocks `query` to resolve `[{ invoices: "6" }]`. `GET()` must return 200. The body must have `ok` true and `db` "up". The `invoices` value must be the number 6, converted from Postgres's string. The `telemetry` value must be a boolean. This test would have failed before the fix, on the `ok` assertion.
2. With `query` rejecting `new Error("connect ECONNREFUSED")`, `GET()` returns 503 with `ok` false and `db` `"down"`. This pins the branch that did not change, so a later edit cannot silently flip it.

The parsed bodies are given explicit types rather than `any`, as the repository rules require.

## How it was checked

The sandbox test command ran all 9 test files (20 tests), including the two new ones, and they passed. The app was also running against the sandbox Postgres; a plain request to `/api/health` returned HTTP 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. That reply is attached as a capture. It confirms the status, `ok`, `db`, a numeric `invoices` and a boolean `telemetry`.

## What was not tested

The database-down case was only exercised through the mocked unit test, not by stopping the sandbox Postgres and calling the live app. No browser was used, as the endpoint has no screen. I did not check how a hosting platform's probe reacts to the new value; I only checked the endpoint's own reply. I also did not compare the `invoices` number against a direct count in the database beyond the value the endpoint reported (6).
