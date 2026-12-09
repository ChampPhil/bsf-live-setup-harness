# Gardening: The health check says ok when the database is up

## plan

In app/api/health/route.ts the success branch returns ok:false; change it to ok:true and add a beside-the-route test mocking @/lib/db. Before: with the database up, GET /api/health replies 200 {ok:false, db:"up"}. After: 200 {ok:true, db:"up"}, with the 503 db-down branch and other fields unchanged.

## files

- app/api/health/route.ts
- app/api/health/route.test.ts

## feature folders

- app/api/health

## acceptance checks

- With the app started and its Postgres running, request GET /api/health: the reply status is 200 and the JSON body has ok equal to true and db equal to "up".
- With the app started and its Postgres running, request GET /api/health: the JSON body still has a numeric invoices field and a boolean telemetry field, as before the change.

## ui change

false

## tests added

- app/api/health/route.test.ts: with @/lib/db query mocked to resolve [{ invoices: "3" }], GET() returns status 200 and JSON { ok: true, db: "up", invoices: 3 }.
- app/api/health/route.test.ts: with @/lib/db query mocked to reject, GET() returns status 503 and JSON with ok false and db "down".

## research

- `{"claim":"The success branch of GET hardcodes ok:false while reporting db \"up\"; the catch branch returns ok:false, db \"down\" with status 503. Only the literal in the success branch must change.","source":"app/api/health/route.ts:9"}`
- `{"claim":"Guardrail 'The health check says ok when the database is up' requires status 200 with ok true and db \"up\" when the database answers; it is checked by using the running app, with no separate proof file to update.","source":".factory/guardrails/GUARDRAILS.md"}`
- `{"claim":"Owners document /api/health as answering 200 when the database is reachable; no doc change is needed.","source":"README.md:31"}`
- `{"claim":"Route tests sit beside the route as *.test.ts and mock lib modules with vi.mock before a dynamic import of ./route; vitest includes **/*.test.ts with the @ alias at repo root.","source":"app/invoices/export/route.test.ts"}`
- `{"claim":"vitest config includes **/*.test.ts in a node environment and resolves @/ to the repo root, so app/api/health/route.test.ts runs under npm test.","source":"vitest.config.ts"}`
- `{"claim":"The sandbox starts Postgres 16 and runs the app with next start on port 3000, so GET /api/health with the database up can be exercised.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"The gardening pipeline may change code and tests; app/api/health is not protected.","source":".factory/definition/policy.yaml"}`
- `{"claim":"Repository rules for agents (integer cents, no any, org_id scoping, no console.log) are in AGENTS.md; the fix touches none of them. The unscoped count query is pre-existing and left as is per the request's 'change nothing beyond'.","source":"AGENTS.md"}`
