## Start here

The health check is a small web address, `/api/health`, that the app answers with a short piece of data. Hosting systems and people watching the app call it to learn whether the app is alive. Only one file decides the answer: `app/api/health/route.ts`. A second file beside it, `app/api/health/route.test.ts`, checks that answer without needing a real database.

A request enters at the `GET` function in the route file. That function asks the database a question through the shared database helper in `lib/db`. If the database answers, the function replies with status 200. If the database fails, the function replies with status 503, which means "service unavailable". The reply is a JSON object, a small block of named values, such as `{"ok":true,"db":"up","invoices":6,"telemetry":false}`.

## app/api/health/route.ts

What it is for: it is the health endpoint. It reports whether the database answers and gives two extra facts, a count of invoices and whether telemetry is switched on.

Before: when the database answered, the success branch replied with status 200 and `db: "up"`, but it also set `ok` to `false`. The reply contradicted itself. A caller reading `ok` saw an unhealthy app even though the database was up.

Now: the success branch sets `ok` to `true`. This is a one-literal change. The `db`, `invoices` and `telemetry` fields are unchanged. The catch branch, which runs when the database query throws, still returns status 503 with `ok: false` and `db: "down"`.

Why: the owners agreed on a rule that, when the database answers, the endpoint must reply 200 with `ok` true. This change makes the code keep that rule. The invoice count query is not scoped by organisation. That was already there and is left alone, because the request says to change nothing beyond what the rule requires.

## app/api/health/route.test.ts

What it is for: automated checks that run with `npm test` under vitest. It follows the pattern used by other route tests in the repository: it replaces the database helper `@/lib/db` with a stand-in using `vi.mock`, then loads `./route` and calls `GET()` directly.

It holds two cases. In the first, the stand-in query resolves with one row whose invoice count is the text "3". The test expects status 200 and a body of `ok: true`, `db: "up"`, `invoices: 3`. The count becomes a number because the route converts it. In the second case the stand-in query rejects, and the test expects status 503 with `ok` false and `db` "down". The second case guards the unchanged failure branch so the fix cannot flip it by accident.

## Across the files

The order of events for one request is: the caller asks for `/api/health`; `GET` runs one query; the reply is built from the result; the caller reads status and `ok`. No data is added, changed or removed. No setting or environment variable is involved, apart from the one that already decides the `telemetry` value.

## What was tested

I requested `/api/health` on the running app with its Postgres database up. The reply was status 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`. The saved response is `files/health.txt`. The invoices value is a number and telemetry is a boolean, as before.

## What was not tested

I did not stop the database on the running app, so the 503 branch was not seen live; it is covered only by the mocked test. I did not run the host's own probe against the endpoint. There is no screen to look at, so no screenshot or video exists.
