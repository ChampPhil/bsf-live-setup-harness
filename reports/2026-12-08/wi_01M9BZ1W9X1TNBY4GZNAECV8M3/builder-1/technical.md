## Start here

The dashboard page loads all invoices for the user's organisation with `listInvoices`. It already computed Outstanding, Overdue and Drafts from that list. This change adds one pure helper and one more line on the page. A reader who stops here needs `lib/invoices.ts` for the logic and `app/dashboard/page.tsx` for the display.

## lib/invoices.ts

This file holds pure helpers about invoices. It gains `customerCount(invoices)`. It returns the size of a `Set` of `customerName` values, so a name repeated across invoices counts once, and statuses do not matter. The input is already scoped by organisation because the caller got it from `listInvoices(orgId)`.

## app/dashboard/page.tsx

This is the dashboard. It now imports `customerCount` and renders `<dt>Customers</dt>` and `<dd data-testid="customers">` after the Drafts pair. The value is a plain number.

## lib/invoices.test.ts

This file holds the unit tests for the helpers. Four new tests cover a repeated name, all four statuses, the same name with different emails, and an empty list.

## Order of events on a request

A signed-in user opens `/dashboard`. The page calls `requireUser()`, which re-checks the session and returns the user, including `orgId`. It then calls `listInvoices(user.orgId)`. That function in `lib/invoice-repo.ts` filters by `org_id` and joins the customers table, so every returned invoice carries `customerName` and `customerEmail`. The page passes the array into `outstandingCents`, `isOverdue`, a draft filter and now `customerCount`. All of these run in memory on the same array, so the numbers stay consistent with each other and with the invoices page.

## Edge cases and data

Nothing is written to the database and no migration is needed. No new query, setting or environment variable was added. An empty list gives 0. Names are compared by exact string, so "Initech" and "initech" count as two. Two customer records with the same name but different emails count once, which matches what the invoices page shows to a reader. A customer with no invoices cannot appear in the list, so it is not counted.

## Money and typing rules

The change touches no money values, so the integer-cents rule is untouched. The helper takes `readonly Invoice[]` and returns a `number`. It uses no `any`. The doc comment describes the parameter in prose, as the other helpers in the file do.

## What the browser check showed

I opened `/dashboard` as the sandbox test user. The list read Outstanding, Overdue invoices, Drafts, Customers, in that order. Customers read 3. The only console message was a 404 for `favicon.ico`, which is unrelated to this change.

## What was not tested

The sandbox database showed different Outstanding and Drafts values than the spec expects, so the data had been changed already. Those lines were not touched. Only the seeded case of 3 customers was viewed in the browser. The extra database cases were not run.

The unit tests run `customerCount` on plain arrays only. They do not render the dashboard page. The full vitest suite passed in the sandbox with 41 tests. Lint and a type check were not run separately beyond what the test command does.
