# [Feature] Show how many customers there are on the dashboard

## plan

Add customerCount(invoices) to lib/invoices.ts: the number of distinct customerName values (exact match), with a doc comment and unit tests. The dashboard renders <dt>Customers</dt><dd data-testid="customers">N</dd> straight after Drafts, from the invoices it already loads with listInvoices(user.orgId). No new SQL, no link, no chart.

## files

- lib/invoices.ts
- lib/invoices.test.ts
- app/dashboard/page.tsx

## feature folders

- app/dashboard
- lib

## acceptance checks

- Signed in as the seeded alice@acme.test, open /dashboard: the definition list reads Outstanding, Overdue invoices, Drafts, Customers in that order, and the Customers value (data-testid="customers") is the plain number 3 with no link or chart inside it.
- Signed in as alice, open /invoices with no search: the Customer column shows exactly 3 different names (Northwind Traders, Globex Corporation, Initech), equal to the dashboard's Customers number.
- Open /invoices?q=Initech (only Initech rows shown), then open /dashboard: Customers still shows 3.
- Insert a second org into the sandbox Postgres with a customer named 'Umbrella Corp' and one invoice for it, then reload /dashboard as alice: Customers still shows 3.
- Insert a fourth customer into alice's org (Acme Studio) with no invoices, reload /dashboard: Customers still shows 3; then add a draft invoice for it, reload: Customers shows 4.
- Insert another customer named 'Initech' (different email) into Acme Studio with a void invoice, reload /dashboard: Customers still shows 3.
- On /dashboard, Outstanding shows $1,349.00, Overdue invoices and Drafts show the same values as on main for the seeded data (Drafts 2).
- npm test passes, including the new customerCount unit tests in lib/invoices.test.ts.

## ui change

true

## tests added

- lib/invoices.test.ts: customerCount counts a name repeated across several invoices once
- lib/invoices.test.ts: customerCount counts customers whose invoices are draft, sent, paid or void
- lib/invoices.test.ts: customerCount counts two customer records with the same name once (different customerEmail)
- lib/invoices.test.ts: customerCount of an empty list is 0

## research

- `{"claim":"The dashboard loads every org invoice with listInvoices(user.orgId) and renders Outstanding, Overdue invoices, Drafts as dt/dd pairs; Drafts is last.","source":"app/dashboard/page.tsx"}`
- `{"claim":"The Invoices page shows customerName for every invoice from listInvoices(user.orgId), narrowed only by the ?q search via matchingCustomer.","source":"app/invoices/page.tsx"}`
- `{"claim":"listInvoices filters by i.org_id and joins customers, so customers without invoices never appear and the list is org-scoped.","source":"lib/invoice-repo.ts:41"}`
- `{"claim":"Pure invoice helpers live in lib/invoices.ts with doc comments describing each parameter in prose.","source":"lib/invoices.ts"}`
- `{"claim":"Doc comments on lib functions describe each parameter in prose; tests are colocated *.test.ts.","source":".factory/definition/context/fundamentals.md"}`
- `{"claim":"Every query is scoped by org_id; never use any.","source":"AGENTS.md"}`
- `{"claim":"Seed creates 3 customers and 6 invoices (2 draft, 2 sent, 1 paid, 1 void) for Acme Studio; customers are created nowhere else.","source":"scripts/seed.mjs"}`
- `{"claim":"Existing unit tests build invoices with an invoice(over) helper in lib/invoices.test.ts.","source":"lib/invoices.test.ts"}`
- `{"claim":"The sandbox exercises the signed-in dashboard and invoice list against seeded Postgres and the full vitest suite.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"Editing an existing test file must be declared; product_work may change code and tests.","source":".factory/definition/policy.yaml"}`
