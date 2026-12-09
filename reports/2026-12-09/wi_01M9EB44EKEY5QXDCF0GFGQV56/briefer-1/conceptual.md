## The problem

A host runs Ledgerly, an invoicing app, and keeps asking it, "Are you alive?" It does this by requesting a special status page. The person watching the app does the same.

When the database was working, the app answered with a success status and a note that the database was up. But the same answer also carried an overall flag set to false. The reply contradicted itself.

A monitor that reads that flag would treat a healthy app as broken. It might restart the app, or raise an alarm at night, for no reason.

## The idea

Think of a light on a machine. The light was wired backwards: it showed red when everything worked. We flip the wire for the working case. We touch nothing else: not the failure case, not the other readings on the panel.

The fix is small on purpose. The reply was only wrong in one place, so only that place changes.

## How it works, step by step

1. A caller requests `GET /api/health`.
2. The route (`app/api/health/route.ts`) asks the database for a count of invoices.
3. If the database answers, the route replies 200. The body now has `ok: true`, `db: "up"`, the invoice count and a `telemetry` flag.
4. If the database fails, the route replies 503 with `ok: false` and `db: "down"`. This is unchanged.

A new test file (`app/api/health/route.test.ts`) checks both outcomes with a fake database.

What checks showed:

- Acceptance check 1 holds. The verifier requested the running app and saw 200 with `ok:true` and `db:"up"` (the reply picture).
- Acceptance check 2 holds. The same reply has `invoices: 6` and `telemetry: false`.
- The guardrail "health check says ok when the database is up" holds, seen directly.
- The home page guardrail holds. The verifier saw the heading "Ledgerly" and a link to `/login` that returned 200. This was checked over HTTP, not by a browser click.

## What we chose not to do

We did not touch the invoice count query. It does not filter by `org_id`, which the repository rules ask for. The request said to change nothing beyond the guardrail, so it stays. A person may want to look at it separately.

We did not change docs. The README already says the endpoint answers 200 when the database is reachable.

## What to watch for

- Any future change must keep 200 with `ok: true` when the database answers.
- The database-down path was not exercised in the live app. The verifier could not stop the database. Only the new test and the unchanged code support it.
- The unscoped count query is a possible data-leak concern, left as it was.
