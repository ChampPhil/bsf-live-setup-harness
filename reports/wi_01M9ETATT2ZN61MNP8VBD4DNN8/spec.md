# [Feature] Add a build-info endpoint for signed-in users

## plan

Add app/api/build-info/route.ts: GET calls getServerSession(authOptions) first; no session orgId -> 401 "sign in first" (as the CSV export), else 200 {"build":"1"}. Today the path is a 404; a route.test.ts is added beside it and nothing else changes. The summary quoted "not signed in" but the export and agreed details return "sign in first", so that text is used.

## files

- app/api/build-info/route.ts
- app/api/build-info/route.test.ts

## feature folders

- app/api/build-info

## acceptance checks

- Signed in with the sandbox's minted session, request GET http://localhost:3000/api/build-info: the status is 200, the content type is JSON, and the body is exactly {"build":"1"}.
- With no session cookie, request GET http://localhost:3000/api/build-info without following redirects: the status is 401, there is no Location header, and the body does not contain "build".
- Run npm test: app/api/build-info/route.test.ts passes with one case for no session (401) and one for a signed-in session (200 with {"build":"1"}), and the rest of the suite still passes.
- Run npm run lint: it passes, including the ledgerly/session-first rule on app/api/build-info/route.ts.
- Signed in, the home page, /dashboard, /invoices and the CSV export at /invoices/export behave as before (the export still downloads a CSV).

## ui change

false

## tests added

- app/api/build-info/route.test.ts: mocks next-auth getServerSession and @/lib/auth with vi.mock like app/invoices/export/route.test.ts; null session -> status 401; { user: { orgId: 7 } } -> status 200 and await res.json() equals { build: "1" }.

## research

- `{"claim":"The CSV export is the pattern to copy: export const dynamic = \"force-dynamic\"; first statement const session = await getServerSession(authOptions); if (!session?.user?.orgId) return new Response(\"sign in first\", { status: 401 }).","source":"app/invoices/export/route.ts:6"}`
- `{"claim":"Route tests mock next-auth and @/lib/auth with vi.mock, then dynamically import ./route and call GET().","source":"app/invoices/export/route.test.ts:1"}`
- `{"claim":"requireUser() redirects to /login, so it is wrong for a JSON endpoint that must answer 401 without a redirect.","source":"lib/auth.ts:60"}`
- `{"claim":"ESLint rule ledgerly/session-first applies to every app/**/route.ts except health, auth and the Stripe webhook, so the new route must call getServerSession as its first statement.","source":"eslint.config.mjs:26"}`
- `{"claim":"The session-first rule accepts any statement that contains a getServerSession/requireUser call as the first statement.","source":".factory/guardrails/eslint/ledgerly-plugin.mjs:48"}`
- `{"claim":"Vitest picks up **/*.test.ts with the @ alias at the repo root, so a test beside the route runs under npm test.","source":"vitest.config.ts"}`
- `{"claim":"The sandbox can sign in with a minted next-auth JWT and run the full npm test suite, so both the 200 and 401 cases can be checked on the running app.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"No /api/build-info route exists today; app/api has only auth, health and webhooks. The agreed request fixes the value at \"1\" and leaves out /api/version and any link.","source":"ran: ls app/api"}`
- `{"claim":"Repo conventions: never use any; money, org_id scoping, vendor calls and env settings rules do not apply because the route touches none of them.","source":"AGENTS.md"}`
- `{"claim":"Functions carry doc comments, so GET gets a short doc comment.","source":"ran: bsf picture data/context/fundamentals.md:16 (Functions carry doc comments)"}`
- `{"claim":"Tests sit beside their route (app/api/health/route.test.ts next to route.ts), so the new test goes in app/api/build-info/route.test.ts.","source":"ran: ls app/api/health"}`
- `{"claim":"No middleware.ts exists, so the route itself is the only sign-in check.","source":"ran: ls middleware.ts"}`
