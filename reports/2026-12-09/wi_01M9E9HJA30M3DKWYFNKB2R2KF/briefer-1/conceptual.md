## The problem

The app has a health page. A hosting service or a person can ask it one question: "are you alive?" The app answers with a small piece of data.

Before this change, the answer was wrong. With the database running and six invoices stored, the app said it was not okay. In the same reply it said the database was up. The two statements contradicted each other.

This matters because the people who watch the app trust that one yes-or-no word. A false "no" can look like an outage when nothing is broken.

## The idea

Think of a light on a machine. Green means working. The light was wired backwards: it showed red while the machine ran fine.

The fix swaps the wire. When the database answers, the light shows green. When the database does not answer, it still shows red.

## How it works, step by step

1. Someone requests the health page, at the address `/api/health`.
2. The app asks the database to count the invoices.
3. The database answers with a count. In the test setup, the count was 6.
4. The app replies with status 200 (the web's code for "fine"). The body now says `ok: true`, `db: "up"`, `invoices: 6` and a `telemetry` flag.
5. If the database had failed instead, the app would reply 503 (the code for "service unavailable"). The body would say `ok: false` and `db: "down"`. That part did not change.

The verifier ran the real app and saw step 4. The reply was 200 with `ok` true and `db` up. The invoice count and the telemetry flag were still there.

## What we chose not to do

We did not touch the database-down reply. The guardrail only talks about the case when the database answers.

We did not change documents. The README already says the page answers 200 when the database is reachable.

We did not change the other fields. The invoice count and the telemetry flag stay as they were.

## What to watch for

What a person using the product will notice: monitors that read `ok` now see true when the app is healthy. Nothing else behaves differently.

The database-down case was not tried live. The verifier could not restart the sandbox with a broken database setting. It was covered by a new test that fakes a database failure, and by the fact that this code was not edited.

A later change must keep both facts true: success means 200 and `ok: true`, and failure means 503 and `ok: false`. The new tests guard both.

The two other guardrail checks, on the home page and sign-in link, were run and hold. The pictures show them.
