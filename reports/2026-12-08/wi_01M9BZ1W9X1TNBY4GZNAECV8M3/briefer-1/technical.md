## Start here

The dashboard is a server page that lists a few figures for the signed-in user's organisation. It loads the organisation's invoices once. It derives each figure from that list with small pure functions kept in `lib/invoices.ts`. A pure function only reads its input and returns a value.

The change adds one such function, `customerCount`, and one line on the dashboard that calls it. It adds unit tests for the function.

The flow: a request enters `app/dashboard/page.tsx`. The page calls `listInvoices(user.orgId)`. It passes the result to `customerCount`. The number is printed in the page.

## lib/invoices.ts

This file holds pure helpers for invoices, such as `isOverdue` and `outstandingCents`. Before, nothing counted customers.

Now it exports `customerCount(invoices)`. It maps each invoice to `customerName`, puts the names in a `Set`, and returns the set's `size`. A `Set` drops repeats, so a name on five invoices counts once. The match is exact: case and spelling matter. The doc comment says that a customer with no invoice is not counted. It takes a `readonly Invoice[]`. There is no database access here, so there is no `org_id` to scope.

## app/dashboard/page.tsx

This is the dashboard page. It already loaded invoices with `listInvoices(user.orgId)` and showed Outstanding, Overdue invoices and Drafts as `dt`/`dd` pairs in one definition list.

Now it imports `customerCount` and adds `<dt>Customers</dt>` and `<dd data-testid="customers">` holding `customerCount(invoices)`. It sits right after Drafts. The `data-testid` lets tests find the value. The value is plain text, with no link or chart. The other lines are unchanged. The invoice list is the same one the page already loaded, so there is no extra query.

## lib/invoices.test.ts

This file holds the unit tests for the helpers. The change adds a `customerCount` import and a `describe("customerCount")` block with four tests, built with the file's `invoice(over)` helper:

- A name repeated over two invoices counts once.
- Invoices in draft, sent, paid and void each with a different name give 4.
- Two invoices with the same name but different `customerEmail` count once.
- An empty list gives 0.

## Worked example

Take Alice's seeded organisation, Acme Studio. It has six invoices: two draft, two sent, one paid and one void. They belong to three customers. The dashboard calls `listInvoices(user.orgId)`. That query filters on `org_id` and joins the customers table, so it returns six invoice objects. Each carries a `customerName`.

`customerCount` maps those six objects to six names. Some names repeat. The `Set` keeps three. The function returns 3. React renders `3` inside the new `dd`. A customer record that has no invoice never appears in the joined result. This is why such a customer is not counted, and why the number matches the Customer column on the invoices page.

## Across files

The order is: load invoices, count distinct names, render. Empty case: an organisation with no invoices shows 0. The unit tests only cover the helper; the page line is covered only by the builder's screenshot. The change adds no data, setting or environment variable. Because the count is over invoices, the number follows whatever `listInvoices` returns. It does not follow the `?q` search on the invoices page, which only filters in that page.

## Why a pure helper and not inline code

The page could have counted names itself. A helper in `lib/invoices.ts` is easier to test, because a unit test can call it with a hand-made list and needs no signed-in user or database. It also follows the repository's habit of keeping invoice logic in `lib/` with a doc comment that describes each parameter in prose. The page stays a thin layer that loads data and prints it.

## Typing and safety notes

`customerCount` takes `readonly Invoice[]`, so it cannot change the list the page also uses for the other figures. It uses no `any`. Money is not involved, so the integer-cents rule does not apply. The page does not call Stripe or Resend. The org check stays in `listInvoices`. The page already used it before this change. So the `org_id` rule is kept by existing code, not by anything new here.

## What was not tested

No verifier report exists, so none of the eight acceptance checks has independent confirmation. Specifically:

- Order Outstanding, Overdue invoices, Drafts, Customers and a plain value 3: the builder's screenshot of `/dashboard` shows this order and 3.
- `/invoices` shows the same 3 names: not shown in any picture.
- `/invoices?q=Initech` then dashboard still 3: not exercised.
- A second org with 'Umbrella Corp': not exercised.
- A fourth customer with no invoices stays 3, then 4 with a draft: not exercised.
- A duplicate 'Initech' with a void invoice: not exercised.
- Outstanding $1,349.00 and Drafts 2: contradicted by the screenshot, which shows $3,449.00 and Drafts 1. Unresolved.
- `npm test` passing: not reported by anyone. The tests are in the diff, but no run is on record.
