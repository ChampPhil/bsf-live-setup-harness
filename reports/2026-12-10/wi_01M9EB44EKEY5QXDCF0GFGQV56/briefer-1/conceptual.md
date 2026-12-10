## The problem

Ledgerly is an invoicing app. It has a status address that other systems call to ask, "Are you alive?" That is the health check.

The health check asked the database a question. The database answered. The page then reported the database as up. But its main yes-or-no flag said no.

So a hosting service or a person watching saw a contradiction. The database was fine, yet the main flag said the app was not. A monitor that reads that flag would treat a healthy app as broken.

The owners agreed on a rule: when the database answers, the reply must say yes. The code did not keep it.

## The idea

Think of a nurse taking your pulse. The pulse is strong, but the chart says "patient unwell." The pulse reading is right. The chart entry is wrong.

The fix is to correct the chart entry. Nothing about how the pulse is taken changes.

## How it works, step by step

1. A caller, such as the host, requests `GET /api/health`.
2. The route function `GET` in `app/api/health/route.ts` asks the database to count invoices.
3. If the database answers, the route replies with status 200. The body now says `ok: true`, `db: "up"`, the invoice count and a `telemetry` flag. Before, `ok` was `false` here.
4. If the database fails, the route replies with status 503. The body says `ok: false` and `db: "down"`. This is unchanged.

A new test file, `app/api/health/route.test.ts`, checks both replies. It uses a fake database so it needs no real one.

## What we chose not to do

We changed nothing else. The request said to change nothing beyond what the rule needs.

The invoice count is not limited to one organisation. This breaks the repository's own rule that every query is scoped by organisation. It was there before, and it was left alone on purpose.

The verifier also found a separate problem in how payment notices are handled. It is not fixed here. See the next section.

## What to watch for

The health check is now correct, and it was seen working in the running app. Both acceptance checks held: status 200 with `ok: true` and `db: "up"`, and numeric `invoices` and boolean `telemetry` fields kept.

The verifier marked a different rule as broken. Payment notices with too small an amount, or the wrong currency, still mark invoices as paid. A notice for a draft invoice still creates a payment row. A person must decide whether that is fixed in its own change.

A third rule, about sending and paying invoices, was not fully checked. Starting a payment could not be tested in the sandbox.

A future change to the health route must keep two things true. A working database gives 200 and `ok: true`. A failing database gives 503 and `ok: false`.
