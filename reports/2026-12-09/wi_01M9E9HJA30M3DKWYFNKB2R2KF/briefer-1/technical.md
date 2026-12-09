## Start here

One request enters and one reply leaves. A caller requests `GET /api/health`. The route file `app/api/health/route.ts` asks the database for a count of invoices through `query` from `lib/db.ts`. It then builds a JSON reply. A second file, `app/api/health/route.test.ts`, tests the route without a real database.

## app/api/health/route.ts

This file is the health endpoint. Its `GET` function returns a `Response`.

Before: when the count query succeeded, it returned `ok: false` with `db: "up"`. That was wrong. It still used the default status 200.

Now: the same line returns `ok: true`. Only that one literal changed. The `invoices` field is `Number(rows[0]?.invoices ?? 0)`. The query casts the count to text, so the code turns it back into a number. The `telemetry` field comes from `telemetryEnabled()`.

The `catch` branch is unchanged. It returns `ok: false`, `db: "down"`, the error message and status 503.

## app/api/health/route.test.ts

This file tests the route with Vitest, the project's test runner. It replaces `@/lib/db` with a fake `query` using `vi.mock`. It loads `./route` after the mock is in place.

The first test makes `query` resolve `[{ invoices: "6" }]`. It expects status 200, `ok` true, `db` "up", `invoices` 6 and a boolean `telemetry`.

The second test makes `query` reject with "connect ECONNREFUSED". It expects status 503, `ok` false and `db` "down". The body types are written out, so no `any` is used.

## Across files

The order is: request, database count, then success or failure reply. No data is added or changed. No setting is new. `telemetry` depends on an existing setting read by `telemetryEnabled()`.

## Walk through one request

Take a caller who requests `GET /api/health` while the database runs and holds six invoices.

1. Next.js, the web framework, routes the request to `GET` in `app/api/health/route.ts`. The line `export const dynamic = "force-dynamic"` makes the framework run the function on every request. It never serves a saved copy, so the reply always reflects the database right now.
2. `GET` calls `query` with `SELECT count(*)::text AS invoices FROM invoices`. The `::text` part makes Postgres return the count as a string. This is a count over the whole table, which suits a health probe. It does not read any one organisation's data.
3. `query` returns an array of rows. The code reads `rows[0]?.invoices`. If the row were missing, `?? 0` supplies zero. `Number(...)` turns the string "6" into the number 6.
4. `Response.json` builds the JSON reply. Because no status is given, it is 200. The body is now `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. This is exactly what the verifier saw in the live reply.

Now take the same caller with the database stopped.

1. `query` throws, for example "connect ECONNREFUSED".
2. The `catch` block catches it. The cast `(err as Error).message` reads the message.
3. The reply is status 503 with `ok` false and `db` "down". A monitor sees a clear failure. The code in this branch was not edited.

## Why only one literal changed

The owners' rule covers one case: the database answers. The route already had the right status, the right `db` value and the right counts. Only the flag was wrong. Changing less keeps the risk small and the review short. The guardrail does not say what the down reply should look like, so that reply was left as it was.

## Rules the change keeps

The change adds no `console.log`, no `any`, no money values, and no Stripe or Resend calls. The query has no `org_id` filter because it is a whole-app count, as it was before. The test uses typed bodies instead of `any`.

## What was not tested

The live check covered the success case only. It saw 200, `ok` true, `db` "up", `invoices` 6 and `telemetry` false. The count matched the table.

The database-down case was not seen live. The tests mock the database, so they do not test a real connection. The verifier reported `npm test` passing and no test config changed. A guardrail check by using the app covers this endpoint, and its checks hold in the live reply.
