## Start here

The dashboard page (`app/dashboard/page.tsx`) loads all invoices for the signed-in user's organisation with `listInvoices`. It already turns them into three numbers. This change adds a fourth, the customer count. The counting lives in a small pure function in `lib/invoices.ts`. Tests sit beside each file.

## lib/invoices.ts

This file holds pure helpers that work on a list of invoices. It gains `customerCount(invoices)`. It returns the size of a `Set` of `customerName` values, so each exact name counts once, in any invoice status. It has a doc comment in the file's usual style. The dashboard calls it.

## lib/invoices.test.ts

This file tests those helpers. Four new tests cover a repeated name, all four statuses, two records sharing a name with different emails, and an empty list.

## app/dashboard/page.tsx

This is the signed-in home page. It now imports `customerCount` and renders `<dt>Customers</dt><dd data-testid="customers">` straight after Drafts. The value comes from the `invoices` already loaded, so there is no new query. The org scoping is unchanged, because `listInvoices(user.orgId)` already filters by `org_id`.

## app/dashboard/page.test.ts

New file. The dashboard had no test, which is why the coverage gate failed on the earlier attempt. It follows `app/invoices/page.test.ts`: it mocks `requireUser`, `listInvoices` and the sign-out button, calls the page, and reads the text in the result. One test checks that Customers comes right after Drafts and counts a repeated name once. Another checks that an empty list gives 0.

## Across files

Data flows from `listInvoices` to `customerCount` to the page. An empty organisation gives 0. No data, setting or environment variable changes.

## Why the earlier attempt was sent back

The first version of this change had the same code but no test for the dashboard page. The coverage gate measures how many changed lines a test runs. It found 50% where 80% is required, and named the import line and the two new lines in `app/dashboard/page.tsx`. The new `app/dashboard/page.test.ts` runs the whole page function with mocked data, so those lines now run. The page is an async server component. Calling it as a plain function returns a tree of elements, and the test's `texts` helper flattens that tree into a list of strings. That avoids needing a DOM library, which the repository does not use. The test sets `React` on the global object because vitest compiles the page with the classic JSX transform, the same workaround used in `app/invoices/page.test.ts`.

## How the seeded numbers were derived

The seed creates three customers with six invoices between them, so a count of distinct names gives 3. The helper compares names with plain string equality. It does not trim, lower-case or look at the email. That matches what a person sees in the Customer column of the invoices page, where each invoice shows its customer name as written.

## What was not tested

The tests do not run a browser. I opened `/dashboard` signed in as the test user. The list read Outstanding, Overdue invoices, Drafts, Customers, and Customers showed 3. I did not insert extra customers or a second organisation in the database. Those cases are covered only by the unit tests. The sandbox data differs from the seed: Outstanding showed $3,449.00 and Drafts 1.
