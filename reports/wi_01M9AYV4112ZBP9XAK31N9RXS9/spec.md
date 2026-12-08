# [Feature] Show how many customers there are on the dashboard

## plan

Before: the dashboard (/dashboard) shows Outstanding, Overdue invoices and Drafts. After: a new `<dt>Customers</dt><dd data-testid="customers">N</dd>` pair sits directly after the Drafts pair inside the same `<dl>`, where N = `new Set(invoices.map((inv) => inv.customerId)).size` over the list `listInvoices(user.orgId)` already returns. That list is the one the Invoices page renders, with no status filter, scoped by `org_id`. The value is a plain number with no link, no chart and no new query.

One correction to the agreed details: they said only the dashboard file changes, but the `Invoice` record has no customer id today (`lib/invoices.ts` has only customerName and customerEmail). To count by customer identity as agreed, add `customerId: number` to the `Invoice` interface in `lib/invoices.ts` (after `number`). Add `customer_id: number` to `InvoiceRow` and `i.customer_id` to the SELECT in `lib/invoice-repo.ts`, mapped in `toInvoice` as `customerId: row.customer_id`. Because typecheck covers test files, also add `customerId: 1` to the typed `invoice()` fixture in `lib/invoices.test.ts`. That is a declared edit to an existing test file and nothing else in that file changes. Do not add a lib helper; the one-line Set count stays in the page. Two different customers with the same name count as two. Repository rules come from AGENTS.md (integer cents, no `any`, every query scoped by org_id) and none is touched beyond keeping the existing org-scoped query. No protected path is involved.

## files

- app/dashboard/page.tsx
- app/dashboard/page.test.ts
- lib/invoices.ts
- lib/invoice-repo.ts
- lib/invoices.test.ts

## feature folders

- app/dashboard
- lib

## acceptance checks

- Signed in as the seeded alice@acme.test, open /dashboard: the definition list reads, in order, Outstanding, Overdue invoices, Drafts, Customers. The Customers line shows 3 (the seeded Acme Studio invoices INV-1001..1006 belong to Northwind Traders, Globex Corporation and Initech).
- On /invoices (no search term), count the different names in the Customer column across all rows, whatever the status (draft, sent, paid, void): the result equals the number on the dashboard's Customers line.
- The Customers value on /dashboard is plain text: it contains no <a> element and no chart (no svg or canvas).
- Insert a new invoice for an existing Acme Studio customer (e.g. Northwind Traders) with SQL against the sandbox Postgres, then reload /dashboard: Customers still shows 3.
- Insert a new customer row in the Acme Studio org with no invoice, then reload /dashboard: Customers still shows 3.
- Insert a new customer and an invoice for that customer, with status void, in the Acme Studio org, then reload /dashboard: Customers shows 4 and the new invoice also appears on /invoices.
- Create a second org, give it a customer and an invoice, then reload /dashboard as alice: Customers is unchanged.

## ui change

true

## tests added

- app/dashboard/page.test.ts (new; same pattern as app/invoices/page.test.ts, mocking @/lib/auth requireUser, @/lib/invoice-repo listInvoices and @/components/SignOutButton): renders the dashboard and checks that the text 'Customers' comes directly after the Drafts value; that two invoices with the same customerId count once; that invoices in draft, sent, paid and void each contribute their customer; that two customers with the same name but different customerId count twice; that the customers <dd> has no <a> child; and that listInvoices is called with the signed-in user's orgId.
- lib/invoices.test.ts: only the typed invoice() fixture gains customerId: 1, so the file still typechecks. No assertions change.

## research

- `{"claim":"Dashboard loads every org invoice with listInvoices(user.orgId) and renders a <dl> whose last pair is <dt>Drafts</dt><dd>; the new pair goes directly after it.","source":"app/dashboard/page.tsx:11"}`
- `{"claim":"The Invoices page renders matchingCustomer(invoices, term) over the same listInvoices(user.orgId); with an empty term every invoice in every status is shown, and the Customer column shows customerName.","source":"app/invoices/page.tsx:15"}`
- `{"claim":"listInvoices filters by i.org_id = $1 with no status filter; the SELECT joins customers but does not return the customer id.","source":"lib/invoice-repo.ts:42"}`
- `{"claim":"Invoice interface has customerName and customerEmail but no customer id, so counting by identity needs a new customerId field.","source":"lib/invoices.ts:5"}`
- `{"claim":"invoices.customer_id is INTEGER NOT NULL referencing customers(id); customers carry org_id.","source":"db/migrations/001_init.sql:24"}`
- `{"claim":"Seed creates Acme Studio with 3 customers, each having at least one of the 6 invoices (statuses sent, paid, sent, draft, void, draft), so the expected seeded Customers value is 3.","source":"scripts/seed.mjs:31"}`
- `{"claim":"lib/invoices.test.ts builds a fully typed Invoice fixture; a new required field breaks typecheck there unless the fixture is updated.","source":"lib/invoices.test.ts:4"}`
- `{"claim":"Typecheck includes all **/*.ts (test files too) and CI runs npm run typecheck before tests.","source":".github/workflows/ci.yml:36"}`
- `{"claim":"Page-test pattern: mock @/lib/auth and @/lib/invoice-repo with vi.fn, put React on globalThis, and walk the element tree for text.","source":"app/invoices/page.test.ts:1"}`
- `{"claim":"Other test fixtures (app/invoices/page.test.ts, export/route.test.ts, [id]/page.test.ts) pass untyped objects to vi.fn mocks, so they need no change.","source":"ran: grep -rn customerEmail app lib"}`
- `{"claim":"Repository rules: integer cents, no any, every query scoped by org_id. There are no stated practices in practices.md.","source":"AGENTS.md"}`
- `{"claim":"The sandbox exercises the dashboard and invoice list signed in against seeded Postgres, so the acceptance checks are runnable here.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"product_work may change code and tests. Edits to existing test files must be declared. None of the planned files is protected.","source":".factory/definition/policy.yaml"}`

## tests changed

- lib/invoices.test.ts
