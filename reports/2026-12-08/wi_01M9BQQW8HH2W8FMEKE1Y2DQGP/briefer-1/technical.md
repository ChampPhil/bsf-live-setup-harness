## Start here

The dashboard is a server page at `app/dashboard/page.tsx`. A signed-in request enters there. The page gets the user from `requireUser` in `@/lib/auth`. It then calls `listInvoices(user.orgId)` in `@/lib/invoice-repo`. That query is limited by `org_id` and joins customers.

The page renders a definition list: terms (`dt`) paired with values (`dd`). A helper file, `lib/invoices.ts`, holds small pure functions such as `outstandingCents` and `isOverdue`. This change adds one more helper there and one more row on the page.

## lib/invoices.ts

This file holds pure helpers that work on a list of invoices. Before, it had no way to count customers.

Now it exports `customerCount(invoices)`. It maps each invoice to `customerName`, puts the names in a `Set`, and returns the set's size. A `Set` keeps one copy of each value, so repeated names count once. The input is read-only and nothing is changed.

The page calls it. It calls nothing else.

## app/dashboard/page.tsx

This is the dashboard page. Before, the list ended with Drafts.

Now it imports `customerCount`. After the Drafts pair it adds a `dt` reading "Customers" and a `dd` with `data-testid="customers"` holding `customerCount(invoices)`. The test id lets tests find the value. The `invoices` variable is the list the page already loaded, so there is no new query. The rule that every query uses `org_id` is still met.

## lib/customer-count.test.ts

New unit tests for `customerCount`. They cover an empty list (0), three distinct names (3), one repeated name (1), and customers whose invoices are only draft or void (2). A small `inv` helper builds invoices.

## app/dashboard/page.test.ts

New page tests. They replace `requireUser` and `listInvoices` with mocks, so no database is needed. The mock list has Northwind (sent and draft), Globex (void) and Initech (paid).

One test checks `listInvoices` is called with org 7, the mocked user's org. The other walks the rendered text and expects `Drafts, 1, Customers, 3` in a row.

## Across files

The order is: session, org-scoped list, `customerCount`, page row. The empty case is covered by the unit test, which returns 0. No setting, environment variable, schema or data change is involved. No money is handled.

The verifier checked these checks with the seeded database and screenshots:

- Order of rows and the value 3 on the dashboard (`dash.png`).
- Plain text: its answer says the value has no `a` or `svg` element.
- Match with the Invoices page: three names across six rows (`inv.png`).
- Another organisation, a duplicate name and an invoice-less customer all leave it at 3 (`dash2.png`).

## Worked example: Alice's dashboard

The seeded organisation, Acme Studio, has six invoices. INV-1001 and INV-1004 belong to Northwind Traders. INV-1002 and INV-1005 belong to Globex Corporation. INV-1003 and INV-1006 belong to Initech.

When Alice opens `/dashboard`, `listInvoices` returns all six, whatever their status. Draft and void invoices are included. `customerCount` maps them to six names and the `Set` reduces them to three. The page prints 3 beside "Customers".

The Invoices page, without a search term, calls `matchingCustomer(invoices, "")`. An empty search term matches every invoice, so it shows the same six rows. A person counting names there also gets 3. That shared source is why the two pages agree.

## Why a Set of names and not customer ids

The `Invoice` type carries `customerName` as a string. It carries no customer id on the list the page loads. Counting names is therefore the only choice without a new query. It also matches what a person sees in the Customer column.

The cost is that two real customers with the same name look like one. The spec accepts this on purpose, and the second Initech record in the verifier's test shows the effect.

## Error and empty states

If the organisation has no invoices, the list is empty and `customerCount` returns 0. The page shows "Customers 0". There is no special branch for it.

If the session is missing, `requireUser` handles that before the list is loaded. This change adds no new failure path. `customerCount` cannot throw on a list of invoices.

## Rules from the repository that apply

The repository rules say every query is limited by `org_id`. No query was added, and the existing one is limited that way. Money stays in integer cents, and this change handles none. The page does not call Stripe or Resend. No `any` was added; the tests use typed helpers and a narrow cast for `React` only.

## How the tests are built

The page test sets `globalThis.React` so the page's JSX can run outside a browser. Its `texts` function walks the element tree the page returns and collects every string and number. That gives an ordered list of what a reader would see. The assertion takes four entries starting at "Drafts" and expects the Drafts value, the label "Customers" and the value 3.

The page test uses `vi.mock` for `@/lib/auth`, `@/lib/invoice-repo` and the sign-out button. The sign-out button is replaced because it is a client component that the test does not need.

The new tests are in new files because edits to existing test files must be declared in the spec, and the spec has no field for that. The verifier confirmed no existing test, script or config changed.

## What was not tested

The spec's check 6, the vitest run of both new files, has no verifier answer. The verifier confirmed only that the diff adds those files and changes no test setup.

The checks did not cover the same name used by two real customers, nor names that differ only in case or spacing. Those count as different names.
