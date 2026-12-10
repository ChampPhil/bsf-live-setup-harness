## Start here

The health endpoint is one route file. Outside systems call it to learn whether the app is alive. It enters at `GET` in `app/api/health/route.ts`. It ends with a JSON reply.

The route calls `query` from `@/lib/db`, the app's database helper. It also calls `telemetryEnabled` from `@/lib/telemetry`. A test file next to the route covers it.

## app/api/health/route.ts

This file answers `GET /api/health`.

Before: the success branch returned `{ ok: false, db: "up", invoices, telemetry }`. The `ok` value was a hardcoded `false`. It contradicted `db: "up"`.

Now: the same branch returns `ok: true`. Nothing else in the line changed.

The function runs `SELECT count(*)::text AS invoices FROM invoices` through `query`. It turns the text count into a number with `Number(...)`, defaulting to 0. If the query throws, the `catch` branch returns status 503 with `ok: false`, `db: "down"` and the error message. That branch is unchanged.

Why: the owners' guardrail says a database that answers means status 200 and `ok: true`.

## app/api/health/route.test.ts

This new file tests the route with Vitest, the project's test runner.

It mocks `@/lib/db` so `query` is a fake function. It also mocks `@/lib/telemetry` so `telemetryEnabled` returns `false`. The route is imported after the mocks, using a dynamic `await import("./route")`.

Test one: `query` resolves `[{ invoices: "3" }]`. `GET()` must return status 200 and exactly `{ ok: true, db: "up", invoices: 3, telemetry: false }`.

Test two: `query` rejects. `GET()` must return status 503 and a body containing `ok: false` and `db: "down"`.

Why: no test covered this route, so the wrong value had gone unnoticed.

## Reading the change as a request

Take one request from a monitoring service. It sends `GET /api/health` to the running app. Next.js routes it to `GET` in `app/api/health/route.ts`. The line `export const dynamic = "force-dynamic"` at the top tells Next.js never to cache the reply. Each call really asks the database.

Before the change, that call came back as status 200 with a body saying the database was up but `ok` was false. A monitor that reads only `ok` would have raised an alarm on a healthy app. After the change, the same call returns `ok: true`. A monitor reading `ok`, and a person reading `db`, now agree.

The response helper is `Response.json`. It sets the status from its second argument. The success branch passes none, so the status is 200. The failure branch passes `{ status: 503 }`, so a failing database is also visible from the status code alone.

## Across files

The order is simple. The request arrives, the query runs, and one of two replies is sent. No data is added or removed. No setting or environment variable is involved, other than whatever `telemetryEnabled` reads.

The count query has no `org_id` filter. It was there before and was left alone, as the request required.

## How the test is wired

The test file uses `vi.mock`, which replaces a module with a fake for the whole file. Vitest moves these calls to the top. That is why the route is loaded with a dynamic `import` after them. A normal static import would load the real database helper first.

A `beforeEach` hook calls `query.mockReset()`. It clears what the fake remembers between tests, so the first test's resolved value cannot leak into the second.

The vitest configuration includes every `**/*.test.ts` file and maps `@/` to the repository root. So the new file runs under `npm test` without any config change. The verifier confirmed that no test was skipped or removed and that no runner setting changed.

## What was not tested

The verifier requested `/api/health` on the running app with Postgres up. It saw 200, `ok: true`, `db: "up"`, `invoices: 8` and `telemetry: false`. The builder saw the same with `invoices: 6`.

The database-down case was not tried live. Only the unit test covers it, and the branch is untouched.

The verifier also found the payment-notice guardrail broken, in code this change does not touch. Short-amount and wrong-currency notices marked invoices paid, and a draft invoice got a payment row. Starting a payment was not checkable, since the sandbox has no working Stripe checkout. The home page and sign-in link check, and the other-organisation invoice check, held.
