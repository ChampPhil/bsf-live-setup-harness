## Start here

The dashboard page (`app/dashboard/page.tsx`) is a server-rendered page. When someone opens `/dashboard`, it checks the session. It then calls `listInvoices` in `lib/invoice-repo.ts`. That function runs one SQL query, limited to the signed-in user's organisation (`org_id`). Each row becomes an `Invoice` object, whose type is declared in `lib/invoices.ts`. The page then computes three figures and renders them in a definition list (`<dl>`).

This change adds a fourth figure, the number of distinct customers. To do that, the `Invoice` object needs the customer's identity number. So the change touches the type, the query and the row mapping. It also adds a line to the page, a new test file, and a field on two test fixtures.

Data flows like this: the database table `invoices` has a `customer_id` column. The query selects it. `toInvoice` maps it to `customerId`. The page counts distinct values. Open `app/dashboard/page.tsx` for the visible change. Open `lib/invoice-repo.ts` for the data change.

## lib/invoices.ts

This file holds the shared `Invoice` type and pure helpers such as `isOverdue`. Before, `Invoice` had `customerName` and `customerEmail` but no customer id. Now it has `customerId: number`, placed after `number`. Counting by name would merge different customers who share a name, so we needed the id.

## lib/invoice-repo.ts

This file holds every database query for invoices. `InvoiceRow` describes one row as the database returns it. It gains `customer_id: number`. The shared `SELECT` text now includes `i.customer_id`. The column already exists in the table (`invoices.customer_id`, an integer that is not null), so no migration is needed. `toInvoice` maps the row field to `customerId`. The `WHERE i.org_id = $1` clause is unchanged, so the result stays limited to one organisation. `listInvoices` and `getInvoice` both use the shared `SELECT`, so both now return the id.

## app/dashboard/page.tsx

This is the dashboard. Before, the list ended with the Drafts pair. Now a `<dt>Customers</dt>` and a `<dd data-testid="customers">` follow it. The value is `new Set(invoices.map((inv) => inv.customerId)).size`. A `Set` keeps each id once, so its size is the number of distinct customers. The list is the same one used for the other figures, with no status filter. So draft, sent, paid and void invoices all count. The value is a number, not a link or a chart. The `data-testid` follows the pattern of the Outstanding and Overdue lines, and lets tests and the verifier find the value.

## app/dashboard/page.test.ts

This new file tests the page without a browser. It follows the pattern of `app/invoices/page.test.ts`. It mocks the session helper `requireUser`, `listInvoices` and the sign-out button. It renders the page and reads the resulting element tree. The tests check that:

- Customers sits directly after the Drafts value.
- `listInvoices` is called with the user's organisation id.
- One customer with two invoices counts once.
- All four statuses contribute.
- Two customers with the same name but different ids count twice.
- The value is a plain number, so it contains no link.

## lib/invoices.test.ts and lib/email.test.ts

Both files build a fully typed `Invoice` fixture. A new required field would break the type check, so each fixture gains `customerId: 1`. No assertion changes. The plan named only `lib/invoices.test.ts`. The type check also flagged `lib/email.test.ts`, so it was updated too.

## Across the files

There is no new query, no migration, no new setting and no new dependency. Order of events on each request: session check, one invoice query, then the in-memory count while rendering. If an organisation has no invoices, the set is empty and the page shows 0.

## What was not tested

I checked the running page as the seeded user and saw Customers 3. I ran the type check and the unit tests. I did not run the acceptance scenarios that insert rows with SQL. These cover a new customer with no invoice, a void invoice for a new customer, and a second organisation. The unit tests cover the counting rules, but not the database path for those cases.
