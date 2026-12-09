## The problem

The health endpoint is how the host, and any person watching, learns that Ledgerly is alive. When the database was up, the endpoint answered with a success status but its message said the app was not okay while also saying the database was up. A reader or a monitoring tool that looks at the okay flag would conclude the app was unhealthy while everything worked. The owners agreed on a rule: when the database answers, the endpoint replies with success and the okay flag set to true. The code did not keep that rule.

## The idea

The fix is to make the flag say what is true. The success path only runs when the database really answered, so on that path the flag should be true. Nothing else needs to move. We changed that one value and added tests so it stays that way. This keeps the change small and easy to review. It is also easy to undo. The people who rely on the endpoint get an honest answer again as soon as this is released. Nobody has to change a setting or learn anything new.

## How it works, step by step

1. Someone requests GET /api/health.
2. The route asks the database for the number of invoices.
3. If the database answers, the route replies 200 with `ok: true`, `db: "up"`, the invoice count and whether telemetry is on.
4. If the database does not answer, the route replies 503 with `ok: false`, `db: "down"` and the error message. This path is the same as before.

## What we chose not to do

We did not change the down case, the status codes, the field names or any other field, because the rule only concerns the database-up case. We did not touch the README or runbook; they already describe the endpoint as answering 200 when the database is reachable. There was only one reasonable way to keep the rule, so no question needed to be put to a person.

## What to watch for

Anything that reads `ok` from this endpoint will now see true when the database is healthy; before, it saw false. A monitor that was set up to expect the old value would change its verdict, though that would have been a mistaken setup. Nothing on screen changes, since this endpoint has no page. The database-down reply was checked only by a unit test, not on the running app.
