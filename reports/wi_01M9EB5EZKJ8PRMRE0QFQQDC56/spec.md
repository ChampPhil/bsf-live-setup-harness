# [Feature] Reword the home page tagline again

## plan

In app/page.tsx, replace the paragraph under the h1 ("Send invoices, take card payments through Stripe, and see what is still owed at a glance.") with "Invoices that get paid, without the chasing." The h1 and the Sign in link stay unchanged, so the home-page guardrail still holds. Rules come from AGENTS.md; no unit test, since vitest only runs node .test.ts files.

## files

- app/page.tsx

## feature folders

- app

## acceptance checks

- Open the home page at / of the running app: the paragraph directly under the heading reads exactly "Invoices that get paid, without the chasing."
- On the home page, the text "Send invoices, take card payments through Stripe, and see what is still owed at a glance." no longer appears anywhere.
- On the home page, the heading still starts with "Ledgerly", and clicking the Sign in link opens the sign-in page at /login rather than an error or a blank page.

## ui change

true

## tests added


## research

- `{"claim":"The line under the Ledgerly heading is the first <p> after the <h1> in the home page component; the heading is \"{appName()}: invoices that get paid\" and the Sign in link points to /login.","source":"app/page.tsx:7"}`
- `{"claim":"The current tagline text appears only in app/page.tsx; no test, journey or doc references it, so only that file changes.","source":"ran: grep -rln \"Send invoices, take card\\|at a glance\" . --exclude-dir=node_modules --exclude-dir=.git"}`
- `{"claim":"Vitest runs in the node environment and includes only **/*.test.ts, with no DOM renderer in the project, so a page render test cannot be added without new tooling; the change is verified in the browser instead.","source":"vitest.config.ts"}`
- `{"claim":"The home-page guardrail requires the heading to start with Ledgerly and the sign-in link to open the sign-in page; the plan leaves both untouched.","source":".factory/guardrails/GUARDRAILS.md"}`
- `{"claim":"The repository's own rules for agents (cents, no any, org_id scoping, no Stripe/Resend calls from pages) are in AGENTS.md; none of them is affected by a text change.","source":"AGENTS.md"}`
- `{"claim":"product_work may change code; app/page.tsx is not a protected path, and the sandbox serves pages (ui_paths **), so the verifier can open / in the browser.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"Policy protects only .github/workflows, .github/bsf, .factory/bin, policy.yaml and .factory/sandbox; app/page.tsx is not among them.","source":".factory/definition/policy.yaml"}`
