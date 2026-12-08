## Start here

The dashboard is the page at `/dashboard`, in `app/dashboard/page.tsx`. It is a server component: it runs on the server and returns the page. It reads the signed-in user, then loads that user's organisation's invoices with `listInvoices(user.orgId)`. That function lives in `lib/invoice-repo.ts` and runs a SQL query filtered by `org_id`.

Data flows like this: the database row, then `toInvoice` in `lib/invoice-repo.ts`, then the `Invoice` shape from `lib/invoices.ts`, then the dashboard. The change adds one field, `customerId`, along that path. The dashboard then counts different values of it.

## lib/invoices.ts

This file defines the `Invoice` type, the shape of one invoice in the app. Before, it had `customerName` and `customerEmail` but no customer id. Now it has `customerId: number`, placed after `number`. The field is required, so every place that builds an `Invoice` must set it. The type checker enforces this. It is needed because counting by name would merge two customers that share a name.

## lib/invoice-repo.ts

This file runs the invoice queries against Postgres. Three edits:

- `InvoiceRow`, the type of a raw database row, gains `customer_id: number`.
- The shared `SELECT` string now also returns `i.customer_id`. The column already existed on the invoices table. It is a non-null reference to customers.
- `toInvoice` maps it to `customerId: row.customer_id`.

The query keeps its `org_id` filter and has no status filter. Every function that uses `SELECT` now returns the id too.

## app/dashboard/page.tsx

This is the dashboard page. It already printed Outstanding, Overdue invoices and Drafts in a `<dl>` (a list of label and value pairs). Now it adds `<dt>Customers</dt>` and `<dd data-testid="customers">` straight after Drafts. The value is `new Set(invoices.map((inv) => inv.customerId)).size`.

`invoices.map` builds a list of customer ids. A `Set` drops repeats. `.size` is how many remain. The result is a number, not wrapped in a link. The `data-testid` attribute gives tests a stable handle.

## lib/invoices.test.ts

Its helper `invoice()` builds a typed `Invoice` for tests. It gains `customerId: 1` so the file still compiles. No assertion changed.

## lib/email.test.ts

It has a typed `Invoice` constant. It gains `customerId: 1` for the same reason. The plan did not list this file. The build found it when type checking, since type checking covers test files. It is a one-line fixture edit.

## app/dashboard/page.test.ts

This new file tests the dashboard. It mocks the sign-in check, `listInvoices` and the sign-out button. It calls the page function and walks the returned element tree. Five tests check:

- Customers comes right after the Drafts value, and `listInvoices` was called with the user's `orgId` (7).
- One customer with two invoices counts once.
- Draft, sent, paid and void invoices each contribute a customer.
- Two customers with the same name but different ids count twice.
- The value is a plain number, not an element, so it holds no link.

## Across files

Order of events: sign-in check, query by organisation, map rows to invoices, count different ids, render. No new query, setting, environment variable or schema change was added.

Empty state: with no invoices the Set is empty and the line shows 0. No test covers that case.

Scoping: the count only sees what `listInvoices` returns, which is already limited to the user's organisation.

## Worked example

Take the verifier's final state: eight invoices in Acme Studio, owned by four customers. Northwind Traders has three of them (INV-1001, INV-1004, INV-1007).

The query returns eight rows. Each row now carries a customer id. For example, all three Northwind rows carry the same id.

`toInvoice` turns each row into an `Invoice` object. The dashboard maps the eight objects to eight ids. Because several ids repeat, the `Set` holds only four values. Its `.size` is 4. React renders that number inside the `<dd>`.

Now look at the Invoices page (`app/invoices/page.tsx`). It reads the same `listInvoices` result and prints one row per invoice. A person counting distinct names there gets four. That is why the two pages agree: they share one source, and the dashboard only collapses repeats.

## Why the id and not the name

The Invoices page shows names, so a name count would look right on the seeded data. The difference shows only when two customers share a name. The id comes from the customers table, so it separates them. One unit test, "counts same-named customers with different ids twice", pins this behaviour. The verifier did not try this case in the running app. Only the unit test covers it.

## Type safety and the test files

`customerId` is required on `Invoice`, not optional. A required field means the compiler lists every place that builds an invoice and lacks the id. The project type checks test files too, and CI runs the type check before the tests. So the two typed fixtures, in `lib/invoices.test.ts` and `lib/email.test.ts`, had to change or CI would fail at the type check. Other tests pass untyped objects to mocks and needed nothing.

The project rules in `AGENTS.md` were respected. No money is computed here. No `any` was added: the new test narrows its tree-walking helpers with explicit casts. The query keeps its `org_id` filter. No external service is called from the page.

## What the verifier checked about the tests

The verifier read the diff against the parent commit. It found no removed tests, no `.skip`, `.only`, `ts-ignore` or `eslint-disable` additions, and no change to `package.json`, the vitest config, the tsconfig or the CI files. So the test setup runs at least what it ran before. This is a reading of the diff, not a run.

## Rollback and risk

The change adds one column to a query and one field to a type. It writes nothing to the database and adds no migration. Reverting the commit restores the old behaviour with no cleanup. The only runtime risk is the query itself: `i.customer_id` is a real column, and the verifier's run showed the query working against Postgres.

## What was not tested

The verifier ran the app signed in as alice@acme.test and passed all seven acceptance checks. It reloaded after each database change:

- Seeded data showed Customers 3, after Outstanding, Overdue invoices and Drafts.
- Adding an invoice for an existing customer left 3.
- Adding a customer with no invoice left 3.
- Adding a new customer with a void invoice gave 4. The Invoices page showed the same 4 names.
- Adding a second organisation with its own data left 4.
- The Customers value contained no link, svg or canvas.

It did not rerun the unit tests or the type check. The gate results are not in this material. The empty-organisation case and large lists were not exercised. The unit tests mock the database, so only the verifier's run covered the real query.

