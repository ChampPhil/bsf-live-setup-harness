## Start here
A signed-in user opens the dashboard page (`app/dashboard/page.tsx`). It reads the user's organisation id from the session. It asks the invoice database file (`lib/invoice-repo.ts`) for invoices and, now, for a customer count. The page renders both. Open `lib/invoice-repo.ts` for the query and the dashboard page for the display.

## lib/invoice-repo.ts
This file holds every database query about invoices. It gains `countInvoicedCustomers(orgId)`. It runs `SELECT COUNT(DISTINCT c.id)::int AS count FROM invoices i JOIN customers c ON c.id = i.customer_id WHERE i.org_id = $1`. The FROM, JOIN and WHERE match `listInvoices`, so the counts agree. The `::int` cast matters: the pg driver returns COUNT as a string otherwise. It returns `rows[0]?.count ?? 0`. The org id scopes the query, as the repo rules require.

## app/dashboard/page.tsx
This page renders the dashboard. It now calls `countInvoicedCustomers(user.orgId)`. It then shows `<dt>Customers</dt><dd data-testid="customers">` after the Drafts entry. The number is plain text, with no link. The org id comes from `requireUser`, never from input.

## app/dashboard/page.test.ts
New unit test with mocked auth and repo. It checks the order, the zero case, the call with org 7, and that the value has no link.

## lib/customer-count.int.test.ts
New Postgres test, skipped without `DATABASE_URL`. It compares the count to the distinct customers in `listInvoices`. It checks that a void-only customer counts, an invoice-less one does not, and another org does not. A `finally` block deletes all inserted rows.

## Order of events and edge cases
On each visit the dashboard page runs `requireUser`, which reads the session and returns the user with an organisation id. The page then calls `listInvoices` for the invoice totals. Next it calls `countInvoicedCustomers` with the same id. Both queries filter on `org_id`, so one organisation never sees another's customers.

An organisation with no invoices gets no row back from the count's grouping, or a row holding 0. The function returns the number 0 in either case, so the page prints "0" and never prints an empty cell.

No data is added, changed or removed in production. No migration is needed, because the `invoices` and `customers` tables already hold what the query reads. No new setting or environment variable is involved. Stripe and Resend are not touched.

Why a separate query? `listInvoices` returns invoices with a customer name and email but no customer id. Two different customers could share a name, so counting names is not the same as counting customers. Counting distinct customer ids in SQL is exact and cheap, and it needs no change to the shared `Invoice` type or to the existing test fixtures that build that type.

The unit test mocks the repository, so it proves the page's wiring and layout only. The integration test proves the query against a real database, including cleanup of the rows it inserts and the case where one customer has several invoices.

## What was not tested
Rendering of the final page was checked once in a browser as the seeded user, showing Customers 3. The Invoices page was not opened. No video was recorded.

