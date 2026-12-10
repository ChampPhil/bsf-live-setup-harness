## The problem

The health endpoint is how the host and the person watching the app learn whether it is alive. When the database was reachable, the endpoint replied with a success status code and reported the database as up. Yet it also said the app was not ok. Anything that reads that flag would conclude the app was unhealthy even though everything was fine. The owners had agreed that a reachable database must give a true flag, and the code did not keep that promise.

## The idea

Make the reply tell the truth. When the database answers, the health reply says the app is ok. The failure path is already right and stays as it is. If the database cannot be reached, the endpoint reports a server error and says the app is not ok.

## How it works, step by step

1. Someone or something requests `GET /api/health`.
2. The route asks the database for the number of invoices.
3. If the database answers, the route replies 200 with `ok: true`, `db: "up"`, the invoice count as a number, and a true/false telemetry flag.
4. If the database does not answer, the route replies 503 with `ok: false` and `db: "down"`.

The only difference from before is the `ok` value in step 3, which used to be false.

## What we chose not to do

We did not touch the failure branch, add new fields, change status codes, or alter how invoices are counted. The invoice count is not limited to one organisation. The repository's rules would normally ask for that. But it is existing behaviour. It sits outside what this guardrail requires. So it is left for a separate change. We also did not change the documentation, since it already describes the endpoint as answering 200 when the database is reachable.

## What to watch for

Anything that was working around the old, wrong `ok:false` by reading the `db` field instead will keep working, because `db` is unchanged. Anything that reads `ok` will now see true while the database is up, which is the intended behaviour. Nothing changes on any screen; this affects only programs that call the endpoint. A new test beside the route checks both the up and down replies, and the reply on the running sandbox app was captured and looked at.

A reader following this should know one more thing. The fix is deliberately tiny, so the review is quick. One value flips from false to true in one branch. A test now pins that value so it cannot silently flip back.
