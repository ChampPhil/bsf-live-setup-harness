## Start here

The health check is one route handler in a Next.js app. A route handler is a file that answers web requests at a fixed address. This one lives in `app/api/health/route.ts` and answers `GET /api/health`.

The request enters at the exported `GET` function. That function calls `query`, a helper from `lib/db` that sends SQL to Postgres. It also calls `telemetryEnabled` from `lib/telemetry`, which says whether optional usage reporting is on. The request ends when `GET` returns a `Response` built with `Response.json`.

Two files matter. `app/api/health/route.ts` holds the behaviour. `app/api/health/route.test.ts` is a new test file that checks it. The host and the person watching call this address to learn whether the app is alive.

## app/api/health/route.ts

This file decides what the health address replies. The line `export const dynamic = "force-dynamic"` makes Next.js run it on every request instead of caching the answer, which is needed for a health check.

Inside `GET`, a `try` block runs `SELECT count(*)::text AS invoices FROM invoices` through `query`. The count is cast to text in SQL, so the code converts it with `Number(rows[0]?.invoices ?? 0)`. If the query succeeds, the handler returns JSON with four fields: `ok`, `db`, `invoices` and `telemetry`. The default status is 200.

Before the change, the success reply had `ok: false`. That contradicted `db: "up"` and the status. Now it has `ok: true`. This is the only line that changed in this file. The reason is the owners' guardrail: when the database answers, the reply is 200 with `ok` true.

The `catch` block is unchanged. If `query` throws, the handler returns `{ ok: false, db: "down", error: message }` with status 503. The error message is read with a cast, `(err as Error).message`, as it was before.

## app/api/health/route.test.ts

This new file tests the route without a real database. It uses `vi.mock`, a Vitest function that swaps a module for a fake, to replace `@/lib/db` with a fake `query` and `@/lib/telemetry` with a function that returns `false`. It then loads the route with a dynamic `await import("./route")`, after the mocks are in place. This is the same pattern the invoice export route test uses.

A `beforeEach` hook resets the fake `query` so tests do not leak into each other.

The first test makes `query` resolve to `[{ invoices: "3" }]`. It calls `GET()` and expects status 200 and a body equal to `{ ok: true, db: "up", invoices: 3, telemetry: false }`. This would have failed before the change.

The second test makes `query` reject with an error. It expects status 503 and a body that contains `ok: false` and `db: "down"`. This protects the failure path from being changed by accident.

## Across files

The order of events on a request is: ask the database, then build the reply. No settings, environment variables, data or database tables change. No other file calls this route inside the code.

The count query does not filter by `org_id`, which the repository's rules normally require. It was already like that, and the request says to change nothing beyond the guardrail, so it is left alone and noted here.

## What was not tested

Both new tests ran and passed. I also asked the running app for `/api/health` after it rebuilt. It replied 200 with `ok: true`, `db: "up"`, `invoices: 6` and `telemetry: false`. I did not stop the database to see the real 503 on the running app; only the mocked test covers that. I did not run the full test suite, lint or a type check.
