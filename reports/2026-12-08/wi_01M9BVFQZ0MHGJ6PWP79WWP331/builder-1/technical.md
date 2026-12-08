## Start here

The change touches four parts. The repository file `lib/invoice-repo.ts` reads invoices from Postgres. The pure helper file `lib/invoices.ts` holds the `Invoice` type and small functions over lists of invoices. The page `app/dashboard/page.tsx` shows the totals. The tests sit beside each of them. Data flows one way: the repo query returns rows, `toInvoice` maps them to `Invoice` objects, the dashboard hands the list to `customerCount`, and the number is printed.

## What changed, file by file

`lib/invoices.ts`: the `Invoice` interface gains a required `customerId: number`. Before, an invoice only carried the customer's name and email, and names are not unique in the database, so counting names would be wrong. A new exported function `customerCount(invoices)` builds a `Set` of the `customerId` values and returns its size. It looks at every invoice in every status, so drafts and voids count. It is pure and has a prose doc comment like its neighbours.

`lib/invoice-repo.ts`: the row type gains `customer_id`, the shared `SELECT` now also selects `i.customer_id`, and `toInvoice` copies it into `customerId`. The `invoices` table already has this column as NOT NULL, so there is no migration. No new query was added. `listInvoices` still filters by `WHERE i.org_id = $1`, so the count can only see the signed-in user's organisation. `getInvoice` uses the same `SELECT`, so it gets the field too.

`app/dashboard/page.tsx`: after the Drafts pair, a new `dt` reading "Customers" and a `dd` with `data-testid="customers"` containing `customerCount(invoices)`. It reuses the `invoices` list the page already loads. The value is a bare number, with no link, so it is plain text.

`lib/invoices.test.ts`: the `invoice()` fixture gets a default `customerId`, because the type now requires it. Three new tests cover two customers with different ids giving 2, many statuses for one customer giving 1, and an empty list giving 0.

`lib/email.test.ts`: the typed `Invoice` fixture gets `customerId: 1` so it still type-checks. No assertion changed.

`app/dashboard/page.test.ts` is new. It follows the mock-and-texts pattern of `app/invoices/page.test.ts`. It mocks `requireUser` and `listInvoices`. It checks the page calls `listInvoices` with the org id 7 only. It checks the text order "Drafts, 1, Customers, 2" for three invoices over two customers. It also checks the Customers value is a plain number child.

## What I ran

The full vitest suite passed (42 tests, 12 files) and `tsc --noEmit` printed no errors. On the running app I signed in as the demo user. The `/dashboard` page listed Outstanding, Overdue invoices, Drafts and Customers. The `customers` element held 3. `/invoices` listed three distinct customer names: Initech, Globex Corporation and Northwind Traders.

The type check matters here. Because `customerId` is required, any code that builds an `Invoice` by hand must now supply it. The compiler found the two test fixtures, and nothing else in the app builds one. Untyped literals in the invoices page tests are unaffected, since they are not checked against the type.

The field is also available to every other reader of `listInvoices` and `getInvoice`. Nothing else uses it yet. That is deliberate, to keep the change small.

## What was not tested

I did not open `/invoices?q=north` and then reopen the dashboard; the code does not read the search term, so the count cannot change. I did not record a video. I did not look at the screenshot by eye; I read the page text instead. No other organisation's data was tried.
