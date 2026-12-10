## Start here

The part involved is one route handler, `app/api/health/route.ts`, which answers `GET /api/health`. It asks the database (through `query` in `lib/db`) how many invoices exist, and reads `telemetryEnabled()` from `lib/telemetry`. Beside it sits `app/api/health/route.test.ts`, which tests the handler with the database mocked. Nothing else is touched: no page, no setting, no dependency, no other route.

## What changed, file by file

`app/api/health/route.ts`: the success branch used to return `Response.json({ ok: false, db: "up", invoices, telemetry })`. The `ok` value was a hard-coded `false`, which contradicted `db: "up"` and the 200 status. It is now `true`. This is the only line that changed. The reply status stays 200 and the other fields are built exactly as before: `invoices` is the count converted with `Number`, and `telemetry` comes from `telemetryEnabled()`. The `catch` branch is unchanged: it still returns `{ ok: false, db: "down", error }` with status 503, so a host that polls the endpoint still sees a failure when the database does not answer.

`app/api/health/route.test.ts`: two tests following the pattern used in `app/invoices/export/route.test.ts` (`vi.mock` for the lib modules, then a dynamic import of `./route`). The first mocks `query` to resolve `[{ invoices: "3" }]` and checks status 200 and a body of `ok: true`, `db: "up"`, `invoices: 3`. The second mocks `query` to reject and checks status 503 with `ok: false` and `db: "down"`. Together they pin both branches so the contradiction cannot return unnoticed.

## Checked on the running app

I requested `/api/health` on the running app with Postgres up. It replied 200 with `{"ok":true,"db":"up","invoices":6,"telemetry":false}`; the capture is `files/health.txt`. `invoices` is a number and `telemetry` a boolean, as the spec requires.

## Why the fix lives in the route and not elsewhere

The wrong value was written directly in the handler. No helper, shared type or setting produces it, so there is nothing upstream to correct. Changing the literal fixes every caller at once, and no caller needs to be edited. The response type is an untyped JSON object built inline, so no type declaration needed to change either. The route is marked dynamic. Next.js therefore builds the reply on every request. It never serves a cached copy. The new value shows up on the first request after the app is rebuilt. That matters for a health check, because a stale answer would hide a real outage. No cache setting was changed.

## Notes for the reviewer

The diff is two files and one changed line of product code.

The count query is not scoped by `org_id`. That is pre-existing, and this request says to change nothing beyond the guardrail, so it was left alone. It returns only a total, not data rows.

## What was not tested

I did not stop the database to see the 503 branch on the live app; that branch is covered only by the mocked test. I did not run the full test suite here beyond relying on the gates, and I did not check how a particular host consumes the field. I also did not test any unusual input, since the route takes none.
