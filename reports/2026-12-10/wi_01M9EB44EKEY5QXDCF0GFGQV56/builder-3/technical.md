## Start here

Ledgerly has one health endpoint, `GET /api/health`, implemented in `app/api/health/route.ts`. It asks the Postgres database (through `lib/db`) how many invoices exist. If the database answers, it replies 200 with a small JSON body. If the query throws, it replies 503 with `db: "down"`. The host that runs the app and the person watching it read this reply to decide whether the app is alive. The parts involved are: the route file (changed), a new test file beside it (added), and the `lib/db` module that the test replaces with a stand-in.

## What changed, file by file

### app/api/health/route.ts

The success branch of `GET` built its reply with the literal `ok: false` next to `db: "up"`. That contradicted itself: the database was up, yet the reply said the app was not ok. The literal is now `ok: true`. Nothing else in the file changed. The status stays 200, `db` stays `"up"`, the `invoices` count is still parsed to a number, and the `telemetry` boolean is still included. The catch branch is untouched: it still returns `ok: false`, `db: "down"` and status 503, so a failing database is still reported as a failure. This is the whole fix because the guardrail only asks that a reachable database produce 200 with `ok` true.

### app/api/health/route.test.ts

This new test sits beside the route, the way other route tests in the repo (such as the invoice export test) do. It uses `vi.mock` to replace `@/lib/db` before importing `./route` dynamically. Two cases are covered. First, with the query resolving to `[{ invoices: "3" }]`, `GET()` returns status 200 and the body `{ ok: true, db: "up", invoices: 3 }`. Second, with the query rejecting, `GET()` returns status 503 and a body with `ok: false` and `db: "down"`. The first case would have failed before the fix; the second guards the branch we deliberately did not touch.

## Checked on the running app

Against the sandbox app and its Postgres, `GET /api/health` returned 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. The raw response, with headers, is saved as `files/health.txt` and recorded as evidence for the `ledgerly-api` surface. That shows the status, `ok`, `db`, a numeric `invoices` and a boolean `telemetry`.

## Why the test mocks the database

The test replaces `@/lib/db` rather than connecting to Postgres. That keeps it fast and free of setup, so it runs anywhere `npm test` runs. The route only needs the query function to resolve or reject, so a stand-in is enough to drive both branches. The route is imported after the mock is registered, because the mock must be in place before the module loads its dependency. This mirrors how the existing route tests in the repo are written, so a maintainer will find it familiar.

## Things left alone

The count query in the route is not scoped by `org_id`. That is pre-existing, the request said to change nothing beyond what the guardrail requires, so it is left as is.

## What was not tested

The database-down case was not exercised on the running app; it is covered only by the unit test with a mocked database. I did not run the full test suite or lint in this pass beyond what the earlier commit already contained.
