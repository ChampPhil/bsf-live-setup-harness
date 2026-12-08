## Start here

Three pieces are involved. The first is `lib/invoices.ts`. It holds pure helpers that turn a list of invoices into numbers. Examples are outstanding money and the overdue test. The second is `app/dashboard/page.tsx`. This is the server-rendered dashboard. It loads the signed-in user's invoices with `listInvoices(user.orgId)`. It shows a few totals in a definition list. The third is a pair of new test files. One covers the helper. The other covers the page. Nothing else changes. There is no new query, schema, setting or dependency.

## What changed, file by file

`lib/invoices.ts` gains `customerCount(invoices)`. It builds a `Set` from every invoice's `customerName`. It returns the size of that set. It sits beside `outstandingCents` and `matchingCustomer`. Those are helpers of the same kind. It takes a readonly array, as they do. It never changes its input.

Counting by name is deliberate. The Invoices page shows its Customer column by name. The request says the dashboard number must equal the count of different names there. Invoice rows carry no separate customer id. So name is the only key the page can see. Counting by email would risk a different number from the Invoices page.

`app/dashboard/page.tsx` imports `customerCount`. It renders one more pair in the existing `<dl>`. That is a `<dt>Customers</dt>` and a `<dd data-testid="customers">` holding the count. It sits straight after Drafts. It reuses the `invoices` array the page already loads. That array is already scoped by `org_id` through `listInvoices(user.orgId)`. So no new query is added. No other organisation's customers can be counted. The value is plain text. There is no link and no chart.

`lib/customer-count.test.ts` checks the helper. An empty list gives 0. Three distinct names give 3. A repeated name counts once. Customers whose only invoices are draft or void are still counted. Status plays no part in the count.

`app/dashboard/page.test.ts` renders the page with `requireUser` and `listInvoices` mocked. It follows the approach of `app/invoices/page.test.ts`. It checks that `listInvoices` is called with the session user's org id. It also checks the rendered text order. That order is Drafts, its value, Customers, then the count. Four invoices over three names give 3. The sibling `SignOutButton` is mocked out so the page renders without a browser.

## Checked on the running app

I signed in as the test user and opened `/dashboard`. The list reads Outstanding, Overdue invoices, Drafts and Customers. Customers shows 3. A screenshot is attached. The vitest run on the two new files passes. The type check is clean.

## Why the shape is small

The change adds one helper and one rendered pair. That is on purpose. The dashboard already has the data it needs. A second data path would be a second thing to keep correct. Reusing the loaded list keeps the organisation filter in one place. It also means the dashboard and the Invoices page read the same rows.

## What was not tested

I did not insert extra rows into the seeded Postgres on the running app. That means no second organisation, no duplicate "Initech" name and no customer without invoices. Those cases rest on the existing org-scoped query and on the unit tests. I did not compare the number with the Invoices page beyond the seeded data. I did not record a video.
