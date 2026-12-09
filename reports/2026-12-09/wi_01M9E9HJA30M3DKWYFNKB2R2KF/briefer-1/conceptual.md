## The problem

Ledgerly has a health page. It is a web address that answers one question: is the app alive? The host that runs the app calls it. So does the person watching over it.

Before this change, a call with the database running got a strange answer. One part said the database was up. Another part, the overall "all is well" flag, said false. The two parts disagreed.

Anything that trusts the overall flag would think the app was broken when it was fine. That could raise a false alarm. The owners agreed on a rule: when the database answers, the overall flag must say true.

## The idea

Think of a light on a dashboard. It should be green when the engine runs. Here the engine ran and the light was red.

The fix flips the light to green in that one case. The case where the database is down already showed red, and it still does.

## How it works, step by step

1. Someone requests `/api/health`.
2. The page asks the database how many invoices exist. This is one count query.
3. If the database answers, the page replies with status 200. The body now has `ok` set to true, `db` set to "up", the invoice count, and a `telemetry` flag. The `telemetry` flag says whether usage reporting is on.
4. If the database does not answer, the page replies with status 503. The body has `ok` false, `db` "down" and the error message. This is unchanged.

The verifier ran the live app. It got 200 with `ok` true, `db` "up", `invoices` 6 and `telemetry` false. The invoice count matched a direct count of the table, which was also 6.

A new test file checks both paths with a fake database. One test makes the count succeed. The other makes it fail with a connection error.

## What we chose not to do

We did not touch the database-down reply. The guardrail says nothing about it.

We did not change the other fields or any documents. The README already says the endpoint answers 200 when the database is reachable.

Nothing else offered a different result, so no question to the owners was needed.

## What to watch for

The database-down reply was not exercised against a real stopped database. The verifier could not stop the sandbox database. That path is covered by the new test and by the fact that its code did not change.

A future change must keep this rule: `ok` is true whenever the database answers, and the status is 200. The app-level check for this guardrail should run again if the file changes.

The new test mocks the database, so it does not prove a real connection works. The live request did that.
