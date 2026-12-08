## Start here

The dashboard page (`app/dashboard/page.tsx`) reads the signed-in user, then asks the repository file (`lib/invoice-repo.ts`) for data. The change adds one question to the repository and one line to the page. Two new test files cover it.

## lib/invoice-repo.ts

This file holds the database queries for invoices. It now also exports `countInvoicedCustomers(orgId)`. It runs `SELECT COUNT(DISTINCT c.id)::int` over invoices joined to customers, filtered by `i.org_id = $1`. The join and filter match `listInvoices`. The `::int` cast is needed because the database driver returns counts as strings. It returns `0` when there is no row.

## app/dashboard/page.tsx

This page shows the dashboard summary. It now calls `countInvoicedCustomers(user.orgId)`. The org id comes from the session, not from input. It renders a `Customers` term and a value marked `data-testid="customers"` after Drafts. Nothing else changed.

## app/dashboard/page.test.ts

Unit tests with mocked auth and repository. They check the order, the value, the zero case, and that the value has no link.

## lib/customer-count.int.test.ts

Database tests. They check the count equals distinct customers in `listInvoices`, and that void-only customers count, invoice-less customers and other organisations do not. They delete what they insert.

## Order of events

A request to /dashboard reaches the page component. The page calls `requireUser()`, which reads the session and returns the user with `orgId`. The page then calls `listInvoices(user.orgId)` and `countInvoicedCustomers(user.orgId)`, one after the other. The page filters the invoice list in memory for overdue and draft counts. It renders a definition list: four term and value pairs, then the "See all invoices" link and the sign-out button.

## Empty and error states

An organisation with no invoices gets `0`. The query returns one row with a count of zero, and the fallback `rows[0]?.count ?? 0` covers the case of no row at all. Errors from the database propagate as before; the page adds no handling of its own. Another organisation's data cannot appear, because `i.org_id = $1` is in the query and the value comes from the session.

## Data changes

No migration, no new table, no seed change. The invoice type does not gain a customer id, which keeps the existing test fixtures valid.

## Why a separate query

`listInvoices` returns invoice records without a customer id. Two different customers could share a name, so counting names in memory could be wrong. Counting `c.id` in the database is exact.

## Checks run in the browser

Signed in as the seeded test user, the dashboard showed Customers 3 after Drafts 2. The Invoices page showed Initech, Globex Corporation and Northwind Traders. The console had no new errors beyond what the page already printed.

## What was not tested

Only the sample organisation was checked in the browser. The two new test files pass here (5 tests); the whole suite was not re-run.

The int test inserts and removes rows in the shared sandbox database, so a crash mid-test could leave extra rows behind. The `finally` block is there to prevent that. The browser check covered Alice's organisation only, not a second organisation through the UI.
