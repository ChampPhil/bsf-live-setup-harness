# [Feature] Show how many customers there are on the dashboard

## plan

Today the dashboard shows Outstanding, Overdue invoices and Drafts. After this change a fourth line, labelled exactly "Customers", comes directly after Drafts. It shows the number of distinct customer records that have at least one invoice (any status, void included) in the signed-in user's organisation. That is the same set of customers the unfiltered Invoices page lists. It is a plain number, with no link and no chart.

How: add one org-scoped repository function to lib/invoice-repo.ts, `countInvoicedCustomers(orgId: number): Promise<number>`. It runs `SELECT COUNT(DISTINCT c.id)::int AS count FROM invoices i JOIN customers c ON c.id = i.customer_id WHERE i.org_id = $1`, which is the same FROM/JOIN/WHERE as listInvoices, so the two cannot disagree. The `::int` is needed because pg returns COUNT as a bigint string. The function returns `rows[0]?.count ?? 0` and gets a prose doc comment like its neighbours. app/dashboard/page.tsx calls it with user.orgId (from requireUser, never from input) and renders `<dt>Customers</dt><dd data-testid="customers">{customers}</dd>` right after the Drafts dd. Nothing else in the dashboard changes. The Invoice type, listInvoices, the Invoices page and the seed are left alone: Invoice carries no customer id, and adding one would mean editing existing typed test fixtures (lib/email.test.ts, lib/invoices.test.ts). That is out of scope.

Tests go only in new files: app/dashboard/page.test.ts (unit, mocks @/lib/auth and @/lib/invoice-repo the way app/invoices/page.test.ts does) and lib/customer-count.int.test.ts (Postgres, skipIf no DATABASE_URL, the same shape as lib/invoice-repo.int.test.ts). The int test must remove every row it inserts in a finally/afterAll, so the seeded org keeps exactly 3 invoiced customers for the browser checks. Repo rules followed: org_id scoping (AGENTS.md), no `any`, and no Stripe/Resend calls involved. No protected path is touched. This is one feature folder plus lib/, so it does not need splitting.

## files

- app/dashboard/page.tsx
- lib/invoice-repo.ts
- app/dashboard/page.test.ts
- lib/customer-count.int.test.ts

## feature folders

- app/dashboard

## acceptance checks

- Sign in as the seeded user (alice@acme.test) and open /dashboard: the definition list reads, in order, Outstanding, Overdue invoices, Drafts, Customers, and the Customers line is the last one.
- On /dashboard for the seeded org, the value beside "Customers" (the dd with data-testid="customers") is 3.
- Open /invoices with no search as the same user: the Customer column shows exactly 3 different names (Northwind Traders, Globex Corporation, Initech), which equals the dashboard's Customers number.
- On /dashboard the Customers dd holds only the number as text: it contains no <a> element and no svg/canvas/img, and the page still has exactly one link to /invoices ("See all invoices").
- On /dashboard for the seeded org, Outstanding, Overdue invoices and Drafts show the same values as on main (Drafts is 2), and /invoices lists the same six invoices (INV-1001 to INV-1006) as on main.
- `npx vitest run app/dashboard/page.test.ts lib/customer-count.int.test.ts` passes against the sandbox Postgres, and afterwards /dashboard still shows Customers 3.

## ui change

true

## tests added

- app/dashboard/page.test.ts: with requireUser resolving { orgId: 7, name: 'Alice' }, listInvoices mocked (a draft, a sent) and countInvoicedCustomers resolving 2, the rendered texts contain 'Customers' immediately followed by '2', and 'Customers' comes after 'Drafts'. countInvoicedCustomers was called with 7.
- app/dashboard/page.test.ts: when listInvoices resolves [] and countInvoicedCustomers resolves 0, the Customers value is '0'.
- app/dashboard/page.test.ts: walk the element tree and find the element with data-testid 'customers'. Its children are only the number, with no anchor element, and the only href anywhere in the tree is '/invoices'.
- lib/customer-count.int.test.ts: for the seeded alice org, countInvoicedCustomers(orgId) equals the number of distinct (customerName, customerEmail) pairs in listInvoices(orgId), which is 3. Seeded Northwind has two invoices but counts once.
- lib/customer-count.int.test.ts: insert into the seeded org one customer with a single void invoice and one customer with no invoices. Insert into a new separate org a customer with an invoice. The seeded org's count becomes 4: void-only counted, invoice-less not counted, other org not counted. The new org's count is 1. All inserted rows and the extra org are deleted in a finally block, and the count is back to 3 afterwards.
- lib/customer-count.int.test.ts: countInvoicedCustomers for an org with no invoices (the freshly created org before its invoice is inserted) returns the number 0, not a string.

## research

- `{"claim":"The dashboard renders Outstanding, Overdue invoices and Drafts as dt/dd pairs in one <dl>, with data from requireUser() and listInvoices(user.orgId). Drafts is the last pair, and the only link is 'See all invoices' to /invoices.","source":"app/dashboard/page.tsx"}`
- `{"claim":"listInvoices selects FROM invoices i JOIN customers c ON c.id = i.customer_id WHERE i.org_id = $1 with no status filter, so void invoices are included. The new count reuses exactly this FROM/JOIN/WHERE.","source":"lib/invoice-repo.ts:42"}`
- `{"claim":"The Invoice type has customerName and customerEmail but no customer id, so a distinct-id count cannot be computed from listInvoices without changing the type.","source":"lib/invoices.ts:5"}`
- `{"claim":"The Invoices page shows matchingCustomer(listInvoices(orgId), term). With an empty term every invoice is kept, so unfiltered it shows every invoiced customer, void included.","source":"app/invoices/page.tsx"}`
- `{"claim":"invoices.customer_id is NOT NULL REFERENCES customers(id), and customers has its own org_id. Customers with no invoices exist only in the customers table.","source":"db/migrations/001_init.sql"}`
- `{"claim":"The seed creates the Acme Studio org with 3 customers and 6 invoices. Northwind has sent+draft, Globex has paid+void, Initech has sent+draft, so the expected count is 3 and Drafts is 2.","source":"scripts/seed.mjs"}`
- `{"claim":"Page unit tests mock @/lib/auth and @/lib/invoice-repo with vi.mock, set globalThis.React, and walk the element tree with a texts() helper instead of a DOM. The new dashboard test follows this pattern.","source":"app/invoices/page.test.ts"}`
- `{"claim":"Repository integration tests are *.int.test.ts, use describe.skipIf(!process.env.DATABASE_URL), close db() in afterAll, and find the seeded user with findUserByEmail('alice@acme.test').","source":"lib/invoice-repo.int.test.ts"}`
- `{"claim":"query<T>() returns the rows typed as T. pg returns COUNT() as a bigint string unless cast, so the SQL casts with ::int.","source":"lib/db.ts"}`
- `{"claim":"Edits to existing test files must be declared, and new test files are always allowed. product_work may change code and tests. .factory/sandbox and workflows are protected, and none of them is touched.","source":".factory/definition/policy.yaml"}`
- `{"claim":"The sandbox can exercise sign-in as the seeded user, the dashboard and invoice list against seeded Postgres, and the full vitest suite including Postgres repository tests.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"Repository rules: every query is scoped by org_id, never use `any`, and server code takes the org from the session.","source":"AGENTS.md"}`
- `{"claim":"Lib functions carry doc comments that describe each parameter in prose. practices.md lists no practices yet.","source":".factory/definition/context/fundamentals.md"}`
- `{"claim":"CI runs typecheck (tsc over **/*.ts, test files included), then lint, db:reset, vitest and build, so new test files must typecheck without `any`.","source":".github/workflows/ci.yml"}`
