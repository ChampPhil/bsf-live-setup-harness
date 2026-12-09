## Start here

The health endpoint is one Next.js route handler, `app/api/health/route.ts`. It asks Postgres for a count of invoices through `query()` in `lib/db.ts`, and reads a telemetry flag from `lib/telemetry.ts`. Its test is `app/api/health/route.test.ts`, which mocks `@/lib/db` so no database is needed. The host and anyone watching call this endpoint to learn whether the app is alive.

## app/api/health/route.ts

The handler has two branches. In the `try` branch the count query succeeded, so the database answered. That branch used to return `Response.json({ ok: false, db: "up", ... })`. The literal `ok: false` contradicted `db: "up"` and told every caller the app was unhealthy while the database was fine. The change replaces that single literal with `ok: true`. The status stays the default 200, and the other fields (`db: "up"`, numeric `invoices` taken from the count, boolean `telemetry`) are untouched. The `catch` branch is deliberately unchanged: it still returns `ok: false`, `db: "down"`, the error message and status 503. The guardrail only speaks about the case where the database answers, so the down case is not altered.

## app/api/health/route.test.ts

Two tests, both written the way other route tests in this repo are (`vi.mock` of dependencies, then a dynamic `import("./route")` before calling `GET()`). The first mocks `query` to resolve `[{ invoices: "6" }]` and checks status 200 and a body of `ok: true`, `db: "up"`, `invoices: 6` and a boolean `telemetry`. The second mocks `query` to reject with a connection-refused error and checks status 503, `ok: false` and `db: "down"`. Together they pin both branches, so the success branch cannot silently go back to `false`.

## Checks made

The change was already committed on this branch before this run. This run confirmed it on the running app: GET /api/health answered 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}` (saved as `files/health.txt`). The sandbox `test` command passed: 9 files, 20 tests. The `.gitignore` edit in the working tree is tooling noise and not part of this change.

## Why this shape

The smallest possible edit is a one-token change in the success branch of `route.ts`. A wider rewrite would alter behaviour the guardrail does not mention. One example is computing `ok` from several signals. Another is changing the failure status. Callers may depend on the existing 503 and on the `error` field in the failure body. Keeping the response keys identical means any existing parser of the body keeps working. The only visible difference is that the boolean now matches reality.

The tests mock `query` instead of using a real connection. That makes them fast and deterministic. They do not depend on the sandbox database. The live request above covers the real wiring through `lib/db.ts`. Together the two give both speed and realism. A future edit that flips the flag back would fail the first test at once.

## What was not tested

The database-down branch was not exercised on the running app, only through the unit test with a mocked rejection. Stopping the sandbox database was not attempted.

