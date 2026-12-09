## Start here

One route handles the health check: `app/api/health/route.ts`. A request to `GET /api/health` enters its `GET()` function. The function asks the database through `query()` from `lib/db.ts`. It then returns JSON. A test file beside it, `app/api/health/route.test.ts`, checks both outcomes.

Data flows from the request, to the database call, to the JSON reply. Open the route file to change behavior. Open the test file to see what is protected.

## app/api/health/route.ts

This file answers the health request. Before, the success branch returned `ok: false` with the default status 200. Now it returns `ok: true`.

`GET()` runs `SELECT count(*)::text AS invoices FROM invoices`. The cast to text makes the count arrive as a string. The code converts it with `Number(rows[0]?.invoices ?? 0)`. The reply also carries `telemetry: telemetryEnabled()`, a boolean.

The `catch` branch is unchanged. It returns `ok: false`, `db: "down"` and the error message, with status 503. The change is a single literal, so the database-down behavior stays the same.

## app/api/health/route.test.ts

This file tests the route. It is new. It replaces `@/lib/db` with a fake `query` using `vi.mock`, then imports `GET` from `./route`.

The first test makes `query` resolve `[{ invoices: "6" }]`. It expects status 200, `ok` true, `db` "up", `invoices` equal to 6, and `telemetry` of type boolean. The second test makes `query` reject with `connect ECONNREFUSED`. It expects status 503, `ok` false and `db` "down".

The tests need no real database. This follows the style of the other route tests in the repository.

## Why the change is this small

The spec asked for one literal to change and nothing else. The guardrail says that when the database answers, the reply is 200 with `ok` true. It says nothing about the failure case, so that branch was left alone. This keeps the review short: one word in one line, plus a test file.

The route sets `dynamic = "force-dynamic"`, so Next.js (the web framework) never caches the reply. Each request really asks the database. That is why a live request can prove the database is reachable, and why the fixed `ok` value is meaningful.

A reader might ask why `ok` is a fixed value and not computed. The route only reaches the success line if the query did not throw. So reaching that line already means the database answered. A fixed `true` there is correct, and a fixed `false` in the catch branch is correct too.

## How the pieces fit together

On success the order is: request, count query, JSON with 200. On failure the order is: request, query throws, JSON with 503. No data is added or changed. No setting or environment variable is involved, apart from whatever `telemetryEnabled()` already reads.

## How each acceptance check was met

The first check asks for a live request returning 200 with `ok` true and `db` "up". The verifier's capture shows exactly that: an HTTP 200 status line, a JSON content type and the body `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. The builder captured the same reply independently.

The second check asks that `invoices` stays numeric and `telemetry` stays boolean. The same capture shows `invoices` as the bare number 6, not a quoted string, and `telemetry` as `false`. The unit test asserts both types as well.

The third check asks that `npm test` passes with the new file. The builder reported 20 tests passing across 9 files. The verifier did not rerun the whole suite as a separate step. It ran the new test file and confirmed from the diff that no test was removed and no test configuration changed.

## What was not tested

The verifier saw the live success reply: 200, `ok` true, `db` "up", `invoices` 6, `telemetry` false. The builder reported that `npm test` passed with 20 tests in 9 files. That result is the builder's report only. The verifier read the diff and ran the new file, and found no tests removed.

The database-down case was never produced live. The sandbox refused to restart with a bad database setting. Only the mocked test covers it.

The home page and sign-in guardrail check ran and held. The home heading starts with Ledgerly and the Sign in link opens the sign-in page. The invoice-number proof in `lib/invoices.ts` is not touched by this change.
