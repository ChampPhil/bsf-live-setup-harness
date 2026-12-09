# Gardening: The health check says ok when the database is up

## plan

In app/api/health/route.ts the success branch returns ok:false; change only that literal to ok:true so GET /api/health replies 200 {ok:true, db:"up", invoices, telemetry} when the query succeeds. The db-down branch (503, ok:false) is unchanged. Add app/api/health/route.test.ts covering both branches.

## files

- app/api/health/route.ts
- app/api/health/route.test.ts

## feature folders

- app/api/health

## acceptance checks

- With the sandbox Postgres running and the app started, request GET http://localhost:3000/api/health: the status is 200 and the JSON body has ok equal to true and db equal to "up".
- In the same reply, the body still has a numeric invoices field equal to the number of rows in the invoices table and a boolean telemetry field.
- npm test passes, including the new app/api/health/route.test.ts.

## ui change

false

## tests added

- app/api/health/route.test.ts: with @/lib/db query mocked to resolve [{ invoices: "6" }], GET() returns status 200 and JSON {ok:true, db:"up", invoices:6, telemetry:<boolean>}.
- app/api/health/route.test.ts: with @/lib/db query mocked to reject new Error("connect ECONNREFUSED"), GET() returns status 503 with ok:false and db:"down".

## research

- `{"claim":"The success branch hardcodes ok:false while returning the default 200 status; the catch branch returns ok:false, db:\"down\" with 503.","source":"app/api/health/route.ts:9"}`
- `{"claim":"The guardrail requires a 200 reply with ok true and db \"up\" when the database is up; it says nothing about the down case, so that branch stays as is.","source":".factory/guardrails/GUARDRAILS.md:61"}`
- `{"claim":"README and runbook describe /api/health as answering 200 when the database is reachable, so no doc text changes.","source":"README.md:31"}`
- `{"claim":"Route tests in this repo mock dependencies with vi.mock and dynamically import ./route before calling GET(); vitest includes **/*.test.ts with the @ alias.","source":"app/invoices/export/route.test.ts:1"}`
- `{"claim":"query() from @/lib/db is the only database call the route makes, so mocking @/lib/db isolates it.","source":"lib/db.ts:22"}`
- `{"claim":"Gardening may change code and tests; app/api/health is not under any protected or guardrail path.","source":".factory/definition/policy.yaml"}`
- `{"claim":"The sandbox runs real Postgres and npm test, so both the live request and the unit test can be exercised.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"Repository rules (AGENTS.md) on cents, org_id scoping, Stripe/Resend and sessions do not touch this route beyond forbidding any and console.log; the change adds neither.","source":"AGENTS.md"}`
