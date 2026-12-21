# Repository Guardrails

This file is automatically synced from `.factory/guardrails/guardrails.yaml`.
Run `./.factory/bin/bsf check-local` before pushing to verify static and formal rules locally.

## Static Checks (Automated)

### Every query on org data names org_id (`org-scoped-queries`)
- **Paths:** `lib/**/*.ts`, `app/**/*.{ts,tsx}`
- **Why:** A query without org_id can return another organisation's invoices, customers or payments. That is a data leak.
- **Command:** `node .factory/guardrails/checks/eslint-rule.mjs ledgerly/sql-names-org`

### Server actions and routes check the session first and take the org from it (`session-first`)
- **Paths:** `app/**/actions.ts`, `app/**/route.ts`
- **Why:** A hidden form field can be forged. The org must come from the verified session, never from the request.
- **Command:** `node .factory/guardrails/checks/eslint-rule.mjs ledgerly/session-first`

### Money is integer cents, converted only in lib/money.ts (`no-float-money`)
- **Paths:** `lib/**/*.ts`, `app/**/*.{ts,tsx}`, `components/**/*.tsx`
- **Why:** Floats drift (0.1 + 0.2). A drifting invoice total is a billing bug.
- **Command:** `node .factory/guardrails/checks/eslint-rule.mjs ledgerly/no-float-money`

### Only lib/ talks to Stripe and Resend or reads their secrets (`vendors-only-through-lib`)
- **Paths:** `app/**/*.{ts,tsx}`, `components/**/*.{ts,tsx}`
- **Why:** Pages that call vendors directly skip test-mode checks and scatter secrets. One door keeps them auditable.
- **Command:** `node .factory/guardrails/checks/eslint-rule.mjs ledgerly/only-lib-talks-to-vendors`

### No any; narrow unknown instead (`no-any`)
- **Paths:** `**/*.{ts,tsx}`
- **Why:** any turns off the type checker exactly where untrusted data enters.
- **Command:** `node .factory/guardrails/checks/eslint-rule.mjs @typescript-eslint/no-explicit-any lib app components`

### No eslint-disable, @ts-ignore or @ts-expect-error (`no-lint-suppressions`)
- **Paths:** `**/*.{ts,tsx,mjs}`
- **Why:** A suppression hides a guardrail at the exact place it was needed. Fix the code or add a reviewed exception in eslint.config.mjs.
- **Command:** `node .factory/guardrails/checks/scan.mjs no-lint-suppressions`

### SQL uses $1 placeholders, never string interpolation (`sql-parameterised`)
- **Paths:** `lib/**/*.ts`, `app/**/*.{ts,tsx}`
- **Why:** Interpolated values in SQL open the door to injection.
- **Command:** `node .factory/guardrails/checks/scan.mjs sql-parameterised`

### Every setting the code reads is listed in .env.example with a placeholder (`env-example-complete`)
- **Paths:** `**/*.{ts,tsx,mjs}`, `.env.example`
- **Why:** A setting missing from .env.example breaks the next person's setup and the factory's test environment.
- **Command:** `node .factory/guardrails/checks/scan.mjs env-example-complete`

### No .env file is committed (`no-committed-env`)
- **Paths:** `**/.env*`
- **Why:** A committed .env leaks real keys into history for good.
- **Command:** `node .factory/guardrails/checks/scan.mjs no-committed-env`

### Database scripts connect through scripts/db-connect.mjs (`db-scripts-wait-for-db`)
- **Paths:** `scripts/**/*.mjs`
- **Why:** A fresh Postgres container restarts once during first-time setup, so a script that connects straight away can be refused or reset. That broke the sandbox seed step twice. connect() retries those errors for up to a minute.
- **Command:** `node .factory/guardrails/checks/scan.mjs db-scripts-wait-for-db`

## Formal Checks (Automated)

### Money formatting and sums are exact for every integer cent amount (`money-integer-cents`)
- **Paths:** `lib/money.ts`
- **Why:** A rounding or padding slip shows customers the wrong total. Property checks cover thousands of amounts, including negatives and boundaries.
- **Command:** `npx vitest run .factory/guardrails/formal/money.formal.test.ts`

### Invoice status rules hold for every combination of statuses (`invoice-lifecycle`)
- **Paths:** `lib/invoices.ts`
- **Why:** Only drafts can be sent, only sent invoices can be paid, and drafts or voids must never reach a customer export or the amount owed.
- **Command:** `npx vitest run .factory/guardrails/formal/invoices.formal.test.ts`

## Runtime Checks (Verified on Running Artifact)

### The invoice export needs a signed-in user and only shows their own org (`signed-in-only-export`)
- **Paths:** `app/invoices/export/**`, `lib/invoice-repo.ts`
- **Why:** The CSV holds customer names and amounts. An anonymous or cross-org request must never get it.
- **Check:** Against the running app, GET /invoices/export without a session returns 401. After signing in as alice@acme.test it returns CSV containing INV-1001 and no draft or void invoice, and no invoice number that belongs to another organisation.

### Replaying a Stripe payment event never double-pays or double-records (`payment-webhook-idempotent`)
- **Paths:** `app/api/webhooks/stripe/**`, `lib/invoice-repo.ts`
- **Why:** Stripe retries webhooks. A second delivery of the same checkout session must not add a second payment or change the invoice again.
- **Check:** Deliver a signed checkout-completed event for a sent invoice twice. The database shows exactly one payments row for that session and the invoice status paid. A wrong amount, wrong currency, or unsigned event changes nothing and is rejected.

### Sending an invoice moves a draft to sent, records the email, and cannot repeat (`send-invoice-flow`)
- **Paths:** `app/invoices/**`, `lib/invoice-repo.ts`, `lib/email.ts`
- **Why:** This is the core billing action. It must change state once, leave an audit row in email_log, and refuse non-drafts.
- **Check:** Signed in, send a draft invoice. Its status becomes sent with a sent_at time and one email_log row exists for it with the log transport. Sending it again changes nothing. Another org's draft id is refused.

## Engineering Practices (Prose Rules)

### A query that skips org_id needs a written reason and a listed exception (`reviewed-org-exceptions`)
- **Paths:** `lib/**/*.ts`, `app/**/*.{ts,tsx}`, `eslint.config.mjs`
- **Why:** The two reviewed exceptions (the payment webhook and the health check) exist because no user is signed in. A new one is a data-leak risk and needs a human decision.
- **Rule:** If a change adds a query without org_id, it must add the function to allowFunctions in eslint.config.mjs, carry a comment saying why no org is available, and constrain the query some other safe way (for example, a signed webhook payload). Otherwise it fails.
