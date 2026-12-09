# [Feature] Change the home page tagline

## plan

In app/page.tsx, the paragraph under the h1 changes from "Send invoices, take card payments through Stripe, and see what is still owed at a glance." to "Get paid faster, with less chasing." Heading and Sign in link stay as they are. Add app/page.test.ts (renders Home with react-dom/server) and set esbuild jsx "automatic" in vitest.config.ts so the test can load the .tsx page.

## files

- app/page.tsx
- app/page.test.ts
- vitest.config.ts

## feature folders

- app

## acceptance checks

- Open the home page (/) of the running app: the paragraph directly under the heading reads exactly "Get paid faster, with less chasing."
- On the home page, the old line "Send invoices, take card payments through Stripe, and see what is still owed at a glance." no longer appears anywhere.
- On the home page, the heading still starts with "Ledgerly" and clicking the Sign in link opens /login, the sign-in page.
- Run npm test: app/page.test.ts passes along with every existing test.

## ui change

true

## tests added

- app/page.test.ts: renderToStaticMarkup(Home()) from react-dom/server contains "<p>Get paid faster, with less chasing.</p>", does not contain "see what is still owed at a glance", has an h1 starting with "Ledgerly", and has an <a href="/login">Sign in</a> link. Plain .ts with no JSX in it, since vitest only includes **/*.test.ts.

## research

- `{"claim":"The line under the heading is the first <p> in app/page.tsx, right after <h1>{appName()}: invoices that get paid</h1>. Its text is \"Send invoices, take card payments through Stripe, and see what is still owed at a glance.\"","source":"app/page.tsx:7"}`
- `{"claim":"The heading reads its name from appName(), which returns NEXT_PUBLIC_APP_NAME or else \"Ledgerly\". The heading is not touched, so the home-page guardrail (heading starts with Ledgerly, Sign in link works) still holds.","source":"lib/brand.ts"}`
- `{"claim":"No other code shows this tagline. The README's \"Invoices and card payments for small studios\" and the layout's metadata description are different text, and the request does not cover them.","source":"ran: grep -rn \"still owed\\|Invoices and card\" --include=*.ts --include=*.tsx --include=*.md ."}`
- `{"claim":"Vitest runs in the node environment and only includes **/*.test.ts, so the new test must be .ts with no JSX. It can call Home() and render the result with react-dom/server, which is already a dependency (react-dom 19.1.0).","source":"vitest.config.ts"}`
- `{"claim":"tsconfig sets jsx to \"preserve\" for Next. Setting esbuild: { jsx: \"automatic\" } in vitest.config.ts makes vitest's transform compile the imported page.tsx itself instead of depending on how tsconfig is read.","source":"tsconfig.json"}`
- `{"claim":"Gate 2 requires at least 80% diff coverage on changed files, and coverage includes app/**. No test covers app/page.tsx today, so without a test the changed line would be uncovered.","source":".factory/guardrails/coverage.json"}`
- `{"claim":"Tests sit beside the code as *.test.ts using vitest describe/it/expect.","source":"app/invoices/export/route.test.ts"}`
- `{"claim":"The sandbox serves every UI path and can render the home page, so the verifier can open / and check the text.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"Owners' rules (integer cents, no any, org_id scoping, no Stripe/Resend in pages) are not affected by a copy change. The no-console.log rule applies to the new test file.","source":"AGENTS.md"}`
- `{"claim":"None of the files planned here are protected by the policy. product_work may change code and tests.","source":".factory/definition/policy.yaml"}`
