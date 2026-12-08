## Start here

Ledgerly is a Next.js invoicing app. The dashboard page loads all invoices for the signed-in user's organisation and shows totals. This change adds one total: the number of distinct customers.

The flow, in order:

- `app/dashboard/page.tsx` calls `listInvoices(user.orgId)`.
- `lib/invoice-repo.ts` runs the SQL and maps rows to `Invoice` objects.
- `lib/invoices.ts` defines `Invoice` and the pure helper `customerCount`.
- The page renders the result.
- Tests live in `lib/invoices.test.ts`, `lib/email.test.ts` and the new `app/dashboard/page.test.ts`.

No migration, no new environment setting.

## lib/invoices.ts

This file holds the `Invoice` type and pure helper functions. Before, `Invoice` had no customer id. Now it has `customerId: number`. A new function `customerCount(invoices)` returns `new Set(invoices.map((inv) => inv.customerId)).size`. A Set holds each id once, so same-named customers with different ids count twice and one customer with many invoices counts once. It does not look at status. An empty list gives 0.

## lib/invoice-repo.ts

This file runs the database queries for invoices. The query joins `invoices` to `customers` and is scoped by `org_id`. Before, it returned the customer's name and email but not the id. Now `SELECT` also includes `i.customer_id`, the `InvoiceRow` type has `customer_id`, and `toInvoice` copies it to `customerId`. The `org_id` filter is untouched, so the count cannot include another organisation.

## app/dashboard/page.tsx

This is the dashboard page, a server component. It already rendered Outstanding, Overdue invoices and Drafts as `dt`/`dd` pairs. Now it imports `customerCount` and adds `<dt>Customers</dt>` and `<dd data-testid="customers">{customerCount(invoices)}</dd>` after Drafts. The value is a bare number. The page does not read the search term, so it is unaffected by searches on the invoices page.

## lib/invoices.test.ts

Unit tests for the helpers. The `invoice()` fixture gained `customerId: 1` because the type now requires it. Three new `customerCount` tests: two ids with the same name give 2; one customer in every status gives 1; an empty list gives 0.

## lib/email.test.ts

A typed `Invoice` fixture gained `customerId: 1` so the file still type-checks. No assertion changed.

## app/dashboard/page.test.ts

New. It mocks sign-in (`requireUser`, org 7) and `listInvoices`, then walks the returned element tree. One test checks `listInvoices` was called with 7 and that the text after Drafts is "Drafts", "1", "Customers", "2" for three invoices across two customers. The second test checks the `customers` element's child is a number, so it holds no link.

## Across files

Order: page calls repo, repo returns invoices with `customerId`, page calls `customerCount`. Empty state: an organisation with no invoices shows 0. Data: nothing is written or migrated.

## Worked example from the demo data

The seeded organisation, Acme Studio, has three customers and six invoices: INV-1001 to INV-1006. Northwind Traders has INV-1001 (sent) and INV-1004 (draft). Globex Corporation has INV-1002 (paid) and INV-1005 (void). Initech has INV-1003 (sent) and INV-1006 (draft).

When Alice opens the dashboard, the page calls `listInvoices(user.orgId)`. The query returns six rows.

Each row now has a `customer_id`. For the demo it is 1, 2 or 3.

`toInvoice` turns each row into an `Invoice` with `customerId` set. `customerCount` maps the six invoices to six ids, such as 1, 2, 3, 1, 2, 3.

The Set collapses them to three values. Its `size` is 3. React renders that number inside the `dd`.

The verifier's screenshot of the dashboard shows exactly this: Outstanding $1,349.00, Overdue invoices 2, Drafts 2, Customers 3.

## Why a Set of ids and not a count of names

The `customers` table has no uniqueness rule on `name`. Two rows can both be called Initech with different emails. If the code counted names, they would merge into one. Counting ids keeps them apart. The verifier tested this by adding a second Initech with a different email and a void invoice. The dashboard moved from 3 to 4.

The request said the number must match the different customers on the Invoices page. For the demo data both views give 3. For same-name customers, the Invoices page would show the same name twice in its table. A person counting names by eye would then see one fewer than the dashboard. That gap is a direct result of counting by id.

## Org scoping and the other organisation case

The project rule is that every query is scoped by `org_id`. This change adds no new query. It reuses `listInvoices`, whose SQL has `WHERE i.org_id = $1`. The page test asserts that `listInvoices` is called with the user's `orgId` and nothing else. The verifier added a second organisation with its own customer and invoice. The dashboard number did not change.

## Customers with no invoices

The count starts from invoices, not from the `customers` table. A customer who has never been invoiced has no invoice row, so it never reaches `customerCount`. The verifier added such a customer and saw no change. This matches the wording of the request, which ties the number to the Invoices page.

## Types and the ripple to tests

`customerId` is a required field on `Invoice`. The project's `tsconfig` is strict and includes test files. Any typed `Invoice` literal without the field fails type-checking. Two existing test files had such literals: `lib/invoices.test.ts` and `lib/email.test.ts`. Both got `customerId: 1`. Untyped literals in `app/invoices/*.test.ts` are not affected. The project policy asks that edits to existing tests be declared, and the plan declares these two.

## Money, `any` and secrets

The change touches no money values, so integer cents are not at issue. It uses no `any`. The test file narrows through typed helpers and a cast of an object to a specific shape. It adds no `.env` entry.

## What the checks showed

- Order and value on the dashboard: shown in the verifier's first screenshot. The verifier also read the page and found no `a`, `svg`, `canvas` or `img` inside the customers `dd`.
- Match with the Invoices page: the second screenshot lists six invoices and three names.
- Edge data: the third screenshot shows 4 after the three additions.
- Existing tests untouched: the verifier found no skip or `only` markers and no config or script changes.
- Search then dashboard: no recorded result. By code, the dashboard never reads the search term.
- `npm test`: no recorded result in the verifier's answers.

## What was not tested

- The verifier's report has no result for `/invoices?q=north` followed by the dashboard.
- It has no recorded result for `npm test`. It only says no tests were skipped or removed.
- The page test checks the element tree, not a real browser. The verifier's screenshots cover the real page for the demo user at 1280x720 only.
- The extra data (same-name customer, no-invoice customer, other organisation) was added to a test database and then removed.
- The checks above for search and `npm test` are the same gaps: nothing recorded either one.
