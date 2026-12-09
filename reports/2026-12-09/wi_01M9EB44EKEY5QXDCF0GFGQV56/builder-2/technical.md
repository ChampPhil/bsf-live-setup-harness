## Start here

Ledgerly is a web app for invoices. It keeps its data in a Postgres database. Next.js (the web framework) serves pages and also small web addresses called API routes. One of these is the health route at `/api/health`, defined in `app/api/health/route.ts`. Hosting platforms and people use it to ask one question: is the app alive and able to reach its database?

The route talks to the database through a helper in `lib/db` (imported as `@/lib/db`) and reads a telemetry flag from `lib/telemetry`. Only the health route and its new test file changed.

## What changed, file by file

### `app/api/health/route.ts`

The `GET` function runs one query: `SELECT count(*)::text AS invoices FROM invoices`. If the query works, the function returns JSON with four fields: `ok`, `db`, `invoices` and `telemetry`. The `db` field is `"up"`. The `invoices` field is the row count turned into a number. The `telemetry` field tells whether telemetry is on.

Before the change, the `ok` field in that success reply was the literal `false`. So the route said the database was up and, in the same breath, said the app was not ok. A monitor that reads `ok` would see a healthy app as failing. Now the literal is `true`. This is the only line changed in the file.

If the query throws, the `catch` branch runs. It returns `ok: false`, `db: "down"` and the error message, with HTTP status 503. This branch is untouched. That keeps the contract simple: `ok` is true exactly when the database answered.

### `app/api/health/route.test.ts`

This is a new test file beside the route, run with Vitest. It replaces `@/lib/db` with a fake `query` function and replaces the telemetry helper so it always returns `false`. It then imports the route and calls `GET()` directly.

The first test makes the fake query resolve with `[{ invoices: "3" }]`. It expects status 200 and a body equal to `{ ok: true, db: "up", invoices: 3, telemetry: false }`. This pins the fix. If someone sets `ok` back to `false`, this test fails.

The second test makes the fake query reject. It expects status 503 and a body containing `ok: false` and `db: "down"`. This pins the behaviour we chose not to change.

## How it was checked

I ran `npx vitest run app/api/health`. Both tests passed. I also requested `GET /api/health` from the running app, backed by its sandbox Postgres. It replied 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. The saved response is `files/health-response.txt`. The `invoices` field was a number and `telemetry` was a boolean, as before.

## Why only one line moved

The guardrail says: when the database answers, the health route replies 200 with `ok` true. The wrong value was a single literal, so the smallest correct fix is a single literal. Rewriting the route, for example to compute `ok` from several checks, would risk changing what monitors already read. The test file exists so the next person who touches this route cannot silently reintroduce the contradiction between `db: "up"` and `ok: false`.

## What was not tested

I did not test the 503 branch against the running app, because that needs the database to be stopped. The unit test covers it with a mock only. I did not run the full test suite, lint or type check; only the health tests ran. No screen is involved, so there is no browser capture.
