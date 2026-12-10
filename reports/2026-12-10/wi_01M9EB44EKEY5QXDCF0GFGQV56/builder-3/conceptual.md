## The problem

The app has a status page meant for machines, whose only job is to tell the outside world whether the app is alive. It answers with a short status document. When the database was reachable, it replied with a success status code and said the database was up, but its overall yes-or-no field said no. Anyone or anything reading that field would conclude the app was unhealthy even though everything was fine. The owners agreed a rule: when the database answers, the status page replies with success and a yes. The code did not keep that rule.

## The idea

The fix is to make the one field agree with everything else the endpoint already says. There is nothing to redesign. The success reply carried a wrong constant, and the constant is corrected.

## How it works, step by step

1. A caller requests `GET /api/health`.
2. The route runs a simple count against the invoices table.
3. If the count comes back, the route replies 200 with `ok: true`, `db: "up"`, the invoice count and whether telemetry is on.
4. If the query fails, the route replies 503 with `ok: false`, `db: "down"` and the error text. This path is unchanged.

A test beside the route checks both paths with a fake database. On the running app with its real Postgres, the reply was 200 and `ok: true`, with the invoice count and telemetry fields still present.

## What we chose not to do

We did not touch the failure path, the count query, the telemetry flag or any documentation, since the README already describes the endpoint as answering 200 when the database is reachable. We did not add a tenant filter to the count, because it is a liveness check and the request asked for nothing beyond the guardrail. We did not add new tooling or dependencies.

## What to watch for

What now behaves differently: with the database up, `ok` is true instead of false. Anything that was (oddly) relying on `ok:false` while the database was up would now see true, but that would be relying on the bug. With the database down, nothing changes. There is nothing to look at on a screen; the proof is the response itself, saved with this pull request.

A reader following this should know that the yes-or-no field is the one most monitors look at first, so a wrong value there does more harm than it looks. It can trigger alerts, restarts or a page to a person for an app that is working. Keeping it truthful is a small change with a real effect on whoever watches the app.
