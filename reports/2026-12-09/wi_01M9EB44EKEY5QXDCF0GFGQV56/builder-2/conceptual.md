## The problem

Imagine a hosting service that checks every minute whether Ledgerly is alive. It asks one question at a web address called the health check. The answer comes back as a small note with a few labelled values. One value is the "ok" value, which should say yes or no. Another says whether the database is "up".

Before this change, the note was confusing. When the database was working, the note said the database was up, but it also said the "ok" value was false. A person glancing at it, or a machine reading only the "ok" value, would decide the app was unhealthy. That could raise a false alarm, or cause a host to restart a perfectly good app.

## The idea

Think of a car dashboard with a light that says "engine fine". The light should be green when the engine runs. Here, the light was wired backwards in one case: the engine ran, and the light stayed red.

The fix rewires that one light. When the database answers, the light is green. When it does not, the light stays red, as it always did. Nothing else about the dashboard changes.

## How it works, step by step

1. A caller asks the app for its health check at `/api/health`.
2. The app runs a quick question against the database, counting invoices. This is the proof that the database is reachable.
3. If the database answers, the app replies with status 200, which means success. The note says `ok` is true, the database is "up", how many invoices there are, and whether telemetry is on. The `ok` value is the only thing that is different from before.
4. If the database does not answer, the app replies with status 503, which means "service unavailable". The note says `ok` is false and the database is "down". This is the same as before.
5. Two new automated checks confirm both replies using a pretend database, so they run fast and need nothing installed.

I also asked the running app and saw status 200 with `ok` true and the database "up".

## What we chose not to do

We did not change the 503 reply, the extra values, or how the invoice count is made. The owners' rule only covers the case where the database answers, and the request says to change nothing beyond the rule.

We did not decide to remove the `ok` value and rely on the status code alone. Callers may already read `ok`, so removing it would be a bigger change with its own risk. We also did not add a live-database test, because the mocked test is cheaper and the running app was checked directly.

## What to watch for

The code is now committed to a simple rule: `ok` is true exactly when the database answers. Any later change to this endpoint must keep that true, including if someone adds more checks such as a queue or a payment service. If so, the owners should decide whether those make `ok` false.

The invoice count in this check does not filter by organisation, which differs from the usual repository rule. It was left as it was on purpose and may deserve its own follow-up. Finally, the database-down case was only checked by the pretend database, not on the live app.
