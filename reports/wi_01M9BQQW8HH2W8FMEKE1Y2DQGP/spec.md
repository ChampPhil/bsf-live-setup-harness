# [Feature] Show how many customers there are on the dashboard

## plan

Add customerCount(invoices) to lib/invoices.ts, counting distinct customer names, and show it as a plain "Customers" number right after Drafts on the dashboard, reusing the org-scoped invoice list it already loads. Before, the dashboard shows Outstanding, Overdue invoices and Drafts; after, it also shows Customers with no link or chart.

## files

- lib/invoices.ts
- app/dashboard/page.tsx
- lib/customer-count.test.ts
- app/dashboard/page.test.ts

## feature folders

- app/dashboard
- lib

## acceptance checks

- After seeding, sign in as the demo user (alice@acme.test) and open /dashboard: the definition list reads Outstanding, Overdue invoices, Drafts, Customers in that order, and the value beside Customers is 3.
- On /dashboard the Customers value (data-testid="customers") is plain text: it contains no <a> element and no chart/svg/canvas element.
- Open /invoices with no search term, count the different names in the Customer column (Northwind Traders, Globex Corporation, Initech = 3): it equals the dashboard's Customers value, even though Globex's only non-paid invoice is void and some invoices are drafts.
- Using the seeded Postgres, insert a second org with two customers and an invoice for each, then reload /dashboard as alice: Customers still shows 3.
- Using the seeded Postgres, insert into Acme Studio a customer named 'Initech' (duplicate name) with one draft invoice and another customer 'Nobody Ltd' with no invoices, reload /dashboard as alice: Customers still shows 3, and /invoices still shows 3 different customer names.
- Run `npx vitest run lib/customer-count.test.ts app/dashboard/page.test.ts`: all tests pass.

## ui change

true

## tests added

- lib/customer-count.test.ts: customerCount returns 0 for an empty list; 3 for three distinct names; counts two invoices with the same customerName once; counts customers whose invoices are only draft or void.
- app/dashboard/page.test.ts (mocks @/lib/auth requireUser and @/lib/invoice-repo listInvoices, same pattern as app/invoices/page.test.ts): listInvoices is called with the session user's orgId; the rendered text contains 'Customers' directly after the Drafts value; with invoices for Northwind (sent, draft), Globex (void) and Initech (paid) the customers value is 3.

## research

- `{"claim":"The dashboard already loads listInvoices(user.orgId) and renders a <dl> with Outstanding, Overdue invoices, Drafts; Drafts is the last <dt>/<dd> pair, so Customers goes after it inside the same <dl>.","source":"app/dashboard/page.tsx:11"}`
- `{"claim":"listInvoices is scoped by WHERE i.org_id = $1 and joins customers, so it only returns customers that have an invoice in the org; no new query is needed and AGENTS.md's org_id rule is met.","source":"lib/invoice-repo.ts:42"}`
- `{"claim":"The unsearched Invoices page renders matchingCustomer(invoices, '') which keeps every invoice in every status, and shows inv.customerName per row; so distinct customerName over listInvoices equals what a person counts there.","source":"app/invoices/page.tsx:15"}`
- `{"claim":"Invoice has customerName: string; pure helpers live in lib/invoices.ts with doc comments describing each parameter in prose (repo taste).","source":"lib/invoices.ts:7"}`
- `{"claim":"Taste: doc comments on lib functions describe each parameter in prose.","source":".factory/definition/context/fundamentals.md"}`
- `{"claim":"Seed creates 3 customers (Northwind Traders, Globex Corporation, Initech), each with invoices including draft and void, so the demo dashboard should show 3.","source":"scripts/seed.mjs:32"}`
- `{"claim":"Edits to existing test files must be declared in tests_changed, which the spec schema has no field for; new test files are always allowed, so tests go in new files rather than lib/invoices.test.ts.","source":".factory/definition/policy.yaml:68"}`
- `{"claim":"Page tests mock requireUser/listInvoices with vi.mock, set globalThis.React, and walk the element tree with a texts() helper; the dashboard test follows this pattern.","source":"app/invoices/page.test.ts:1"}`
- `{"claim":"The sandbox exercises the dashboard and invoice list against seeded Postgres with a minted session, plus the full vitest suite, so every check is runnable here.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"Repo rules: integer cents, no any, every query scoped by org_id, Stripe/Resend only via lib/; nothing here touches money, Stripe or Resend.","source":"AGENTS.md"}`
- `{"claim":"vitest includes **/*.test.ts, so new test files under lib/ and app/dashboard/ are picked up.","source":"vitest.config.ts:7"}`
