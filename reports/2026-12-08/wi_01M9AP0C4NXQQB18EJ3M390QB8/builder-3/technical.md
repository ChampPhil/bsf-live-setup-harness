## Start here

The dashboard page (`app/dashboard/page.tsx`) reads the signed-in user and shows totals. It gets its data from `lib/invoice-repo.ts`, which holds the database queries. We add one query there and one line of output on the page. Two new test files cover them.

## lib/invoice-repo.ts

This file holds the queries for invoices. It already had `listInvoices`, which selects invoices joined to customers for one organisation. We add `countInvoicedCustomers(orgId)`. It runs `COUNT(DISTINCT c.id)` over the same join and the same `i.org_id = $1` filter. The `::int` cast matters because the database driver returns counts as strings otherwise. The function returns `0` when no row comes back. Every query stays scoped by `org_id`.

## app/dashboard/page.tsx

The page already called `requireUser()` and `listInvoices(user.orgId)`. It now also calls `countInvoicedCustomers(user.orgId)`. It then renders a `<dt>Customers</dt>` and a `<dd data-testid="customers">` after the Drafts pair. The organisation id comes from the session, never from a form field.

## app/dashboard/page.test.ts

A unit test that mocks the auth and repository modules and walks the rendered element tree. It checks the order, the value, the zero case, that the value has no link, and that the call used the user's organisation id.

## lib/customer-count.int.test.ts

An integration test against Postgres. It compares the count with the distinct customers in `listInvoices`. It adds a void-only customer, an invoice-less customer and another organisation, checks the counts, and removes every row it added.

## How the data flows

A request for `/dashboard` enters the page component. The page first calls `requireUser()`, which reads the session cookie and returns the user and their `orgId`. If there is no session, the user is sent to sign in, so the new query never runs for a stranger. The page then calls `listInvoices` for the money totals and the draft count. After that it calls `countInvoicedCustomers`. Both queries use the same `orgId`, and both end at the rendered list.

The two calls run one after the other, not together. That keeps the diff small and matches the page's existing style. The cost is one more short query per page view, which is cheap on an indexed table.

## Empty and edge states

An organisation with no invoices gets `0`, because the function falls back with `?? 0`. A customer with several invoices counts once, because the query counts distinct customer ids. A customer whose only invoice is void still counts, because the Invoices page lists void invoices too. A customer with no invoices is not counted, because the join drops them. Another organisation's customers are never counted, because of the `org_id` filter.

## Data and settings

No migration, no new table, no new column and no new environment variable. The change reads existing data only. The `Invoice` type is unchanged, so existing test fixtures are untouched.

## What was not tested

Browser checks covered the dashboard and invoices page for the seeded user. In this sandbox the Drafts line showed 1, not 2: invoice INV-1006 is `sent` in the database although the seed makes it a draft. Earlier verification activity changed that data. The code does not touch it.
