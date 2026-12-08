## The problem

Alice Moreno signs in to Ledgerly, an invoicing app. Her dashboard shows money owed, overdue invoices and drafts. It does not say how many customers she bills.

She wanted a "Customers" line next to Drafts. The number must match the different customers she sees on the Invoices page.

## The idea

Think of a stack of invoices. Each one has a customer's id stamped on it. To count customers, sort the stack by that stamp and count the piles.

The count looks at every invoice, whatever its status. A customer with only a void invoice still counts. A customer with no invoices at all does not count.

## How it works, step by step

1. Alice opens the dashboard page (`app/dashboard/page.tsx`). It already loads every invoice for her organisation with `listInvoices`.
2. The database query in `lib/invoice-repo.ts` now also returns each invoice's customer id (`i.customer_id`). Each invoice carries it as `customerId`.
3. A new function, `customerCount` in `lib/invoices.ts`, puts the ids into a `Set`. A Set keeps each value once. Its size is the answer.
4. The page shows the answer after Drafts as the label "Customers" and a plain number. The number has `data-testid="customers"`, a hook for tests.
5. With the demo data, six invoices belong to three customers. The dashboard shows 3. Counting the distinct names on the Invoices page also gives 3.

## What we chose not to do

- We did not count distinct names. Two different customers can share a name. The database allows it.
- We did not write a new query. Reusing `listInvoices` keeps the org scope, so only Alice's organisation is counted.
- We did not follow the search box. The dashboard counts all customers, even after a search on the Invoices page.
- No link, chart or migration. The value is plain text.

## What to watch for

- Customers with the same name now count twice. The Invoices page shows both under one name, so the two numbers can differ by design.
- Every `Invoice` now needs a `customerId`. Any new code that builds one must supply it.
- The verifier saw these in the running app. The order and the 3 on the dashboard. The plain-text value. Six invoices across three names.
- The verifier also saw the edge data behave. The same-name customer counted. The no-invoice customer did not. The other organisation did not.
- Not verified in the verifier's report: the `/invoices?q=north` then dashboard check, and the `npm test` run. The tests exist in the diff. No one recorded them passing.
- The builder's own screenshot was not looked at by its author, so it is not shown here.
