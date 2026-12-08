# [Feature] Show how many customers there are on the dashboard

## plan

Dashboard gains a 'Customers' dt/dd right after Drafts showing a plain count of distinct customerIds across listInvoices(user.orgId), any status (demo: 3); before, there is no such line. Invoice gains customerId (repo selects i.customer_id) and lib/invoices.ts gains a pure customerCount(). No migration and no env change.

## files

- lib/invoices.ts
- lib/invoice-repo.ts
- app/dashboard/page.tsx
- lib/invoices.test.ts
- lib/email.test.ts
- app/dashboard/page.test.ts

## feature folders

- app/dashboard
- lib

## acceptance checks

- Signed in as the seeded demo user (alice@acme.test), open /dashboard: the definition list reads Outstanding, Overdue invoices, Drafts, Customers in that order, and the dd after the 'Customers' dt (data-testid="customers") shows exactly 3.
- On /dashboard the Customers value is plain text: the dd with data-testid="customers" contains no <a> element and no svg/canvas/img, and the dt text is exactly 'Customers'.
- Open /invoices with no search term: the Customer column lists exactly 3 distinct names (Northwind Traders, Globex Corporation, Initech) across the 6 invoices of statuses draft, sent, paid and void, matching the dashboard's Customers: 3.
- Open /invoices?q=north (search narrows to one customer), then reopen /dashboard: Customers still shows 3.
- Run `npm test`: the new customerCount unit tests and app/dashboard/page.test.ts pass, along with the existing suite.

## ui change

true

## tests added

- lib/invoices.test.ts: customerCount counts two invoices with the same customerName/different customerId as 2; several invoices (draft, sent, paid, void) for one customerId as 1; an empty list as 0.
- app/dashboard/page.test.ts (new, same mock-and-texts pattern as app/invoices/page.test.ts): with requireUser mocked to orgId 7 and listInvoices mocked, the page calls listInvoices with 7 only, renders 'Customers' immediately after the Drafts value, and shows the distinct-customerId count (e.g. 3 invoices across 2 customers gives 2); the Customers dd has no link child.

## tests changed

- lib/invoices.test.ts: add customerId to the invoice() fixture default (required by the new Invoice field) and add the customerCount tests.
- lib/email.test.ts: add customerId to the typed Invoice fixture so it still type-checks; no assertion changes.

## research

- `{"claim":"Dashboard already loads every org invoice via listInvoices(user.orgId) and renders Outstanding, Overdue invoices, Drafts as dt/dd pairs; Drafts dd is last, before the 'See all invoices' link.","source":"app/dashboard/page.tsx:11"}`
- `{"claim":"listInvoices is org-scoped (WHERE i.org_id = $1) and joins customers; it does not select customer_id, and Invoice has no customer id field.","source":"lib/invoice-repo.ts:18"}`
- `{"claim":"Invoice interface lives in lib/invoices.ts with pure helpers documented by prose doc comments; that is where customerCount goes.","source":"lib/invoices.ts:5"}`
- `{"claim":"Invoices page lists every invoice from the same listInvoices call, showing customerName per row; search is an optional filter (left out of this count).","source":"app/invoices/page.tsx:43"}`
- `{"claim":"Schema: customers(id, org_id, name, email) with no uniqueness on name; invoices.customer_id NOT NULL references customers(id). Status is one of draft, sent, paid, void.","source":"db/migrations/001_init.sql:16"}`
- `{"claim":"Seed creates 3 customers for Acme Studio and 6 invoices covering all 3 customers and all four statuses, so the demo count is 3.","source":"scripts/seed.mjs:31"}`
- `{"claim":"Typed Invoice fixtures in lib/invoices.test.ts and lib/email.test.ts break once customerId is required; untyped literals in app/invoices/*.test.ts are unaffected.","source":"ran: grep -rn customerEmail app lib"}`
- `{"claim":"tsconfig includes **/*.ts and is strict, so test files are type-checked; policy requires edits to existing test files to be declared.","source":"tsconfig.json"}`
- `{"claim":"Policy: product_work may change code and tests; existing test edits must be declared (tests.declared_edits: required). None of the planned files are protected.","source":".factory/definition/policy.yaml"}`
- `{"claim":"Rules: integer money, no any, every query scoped by org_id, no new env settings. Reusing listInvoices keeps org scoping; no new query.","source":"AGENTS.md"}`
- `{"claim":"Page tests mock @/lib/auth and @/lib/invoice-repo and walk the element tree with a texts() helper; the new dashboard test copies this.","source":"app/invoices/page.test.ts:8"}`
- `{"claim":"Sandbox exercises sign-in as the seeded user, the dashboard and invoice list against seeded Postgres, and the full vitest suite.","source":".factory/sandbox/manifest.json"}`
