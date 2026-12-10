## The problem

The app exposes a status address that other programs and people use to learn one thing: is the app alive? The hosting platform polls it, and a person watching the app glances at it. The reply is a small piece of JSON with a yes-or-no health field. When the database was working, the reply said the database was up and carried a normal success status. Yet the health field said no. The reply contradicted itself. A tool that reads that field would decide a healthy app was broken, and a person would have to know to ignore it.

## The idea

The owners agreed a rule: when the database answers, the health address replies with success and a health field of yes. The code simply did not keep it. The fix is to make the code say what the rule says, by flipping the single wrong value from no to yes. Nothing about how health is measured changes; only the label it reports.

## How it works, step by step

1. Someone requests `GET /api/health`.
2. The route asks the database for a count of invoices. This doubles as the check that the database is reachable.
3. If the database answers, the route replies 200 with `ok: true`, `db: "up"`, the invoice count and whether telemetry is enabled. Before, step 3 said `ok: false`.
4. If the database does not answer, the route replies 503 with `ok: false`, `db: "down"` and the error message. This is unchanged.

A small test beside the route checks both replies using a stand-in for the database, so the rule stays kept in future changes.

## What we chose not to do

We did not touch the failure reply, the invoice count, or the telemetry flag. We did not rework the count query. Other queries in this app are scoped to an organisation. This one is a whole-app liveness probe. Changing it was not asked for. We did not add new fields or change status codes. There was only one way to keep the rule, so there was no choice to put to a person.

## What to watch for

A caller might have read `ok: false` from a healthy app and worked around it. That caller now sees `ok: true`. This is the intended behaviour. A caller that depended on the wrong value would change. Nothing else visible changes: no screens, no settings, no data. I confirmed the live reply is `200 {"ok":true,"db":"up","invoices":6,"telemetry":false}`. The database-down path was not exercised on the live app.
