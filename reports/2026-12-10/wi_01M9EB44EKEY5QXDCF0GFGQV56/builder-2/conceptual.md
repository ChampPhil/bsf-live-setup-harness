## The problem

The app has a health address meant for programs. The host that runs the app and the person watching it use that address to learn whether the app is alive. When the database was working, the endpoint answered with a success status and said the database was up, but it also said the overall result was false. The two halves of the answer disagreed. Anyone or anything that reads the overall result would conclude the app was unhealthy when it was fine.

## The idea

The owners agreed on a rule: when the database answers, the health endpoint replies with success and an overall result of true. The code did not keep that rule because the success branch had the wrong value written into it. The fix is to make the value match the rule.

## How it works, step by step

1. Someone requests `GET /api/health`.
2. The handler asks the database for the number of invoices.
3. If the database answers, the handler replies with status 200 and a body saying `ok: true`, `db: "up"`, the invoice count, and whether telemetry is on. Before this change that first field said `false`.
4. If the database does not answer, the handler replies with status 503 and `ok: false`, `db: "down"`, and the error message. This part is the same as before.

I confirmed step 3 on the running app and kept the response as evidence. Tests beside the route check both outcomes with the database simulated.

## What we chose not to do

We did not change how health is decided, add new fields, or rework the route. The count query is not limited to one organisation. The repository's rules would normally require that. It was already so. It is outside this request, so we left it. We did not touch documentation, because it already says the endpoint answers 200 when the database is reachable.

## What to watch for

This section is short on purpose, because the change is small and easy to review in one glance.

The only visible difference is the one value, `ok`, flipping from false to true when the database is up. Anything that was written to treat `ok: false` on a 200 as normal would now behave differently, though that would be an odd thing to depend on. The down case is unchanged, so alerts based on the 503 status keep working. Nothing on screen changes, since this is an interface for programs.
