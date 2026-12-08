## The problem

Alice runs the books for Acme Studio. She opens the dashboard, the first page after sign-in. It shows three numbers: what is owed, how many invoices are overdue, and how many are drafts. It does not say how many customers she bills.

To find out, she must open the Invoices page and count different names by hand. A customer with three invoices appears three times, so the count is easy to get wrong.

## The idea

Add one more line to the dashboard, called "Customers". It is a head count. Picture a sign-in sheet where each person signs once per visit. To count people, you do not count signatures. You count different people.

The dashboard already has the list of invoices. Each invoice belongs to one customer. So the number of different customers on that list is the answer. It matches the Invoices page by construction, because both read the same list.

## How it works, step by step

1. Alice opens the dashboard (`app/dashboard/page.tsx`). The page asks for her organisation's invoices with `listInvoices`. That function only returns invoices for her organisation.
2. Before this change, each invoice carried the customer's name and email but not the customer's id. Two different customers could share a name, so a name is a weak way to tell them apart. The change adds `customerId` to the invoice record (`lib/invoices.ts`).
3. The database query that loads invoices (`lib/invoice-repo.ts`) now also selects `customer_id`. It copies it into `customerId` when it builds each invoice.
4. The dashboard collects every invoice's `customerId` into a `Set`. A `Set` keeps each value once, so its size is the number of different customers.
5. That size is shown as a plain number after Drafts. There is no link and no chart.
6. Two test files build sample invoices by hand. They need the new required field to keep compiling. They each gain `customerId: 1` and nothing else.

In the verifier's run, the seeded data gave 3. After a new customer with a void invoice was added, it gave 4. The Invoices page listed the same 4 names.

## What we chose not to do

We did not count customer records directly. A customer with no invoice would then count, and it would not match the Invoices page. The request said the two must match.

We did not count by name. Two customers who share a name would collapse into one.

We did not add a new database query or a helper function in `lib/`. The one-line count lives in the page, over data already loaded.

We did not make the number a link or add a chart.

## What to watch for

The count means "customers who have at least one invoice". A customer with none is not counted. That is deliberate. If the product later wants "all customers", this line will need a different source.

Every invoice, in any status, counts. That includes void ones. A customer whose only invoice is void still counts. This matches the Invoices page, which also shows void invoices.

The page counts in memory. That is fine for a small list. A very large organisation would load every invoice to get one number.

The invoice record now requires `customerId`. Any future code or test that builds an `Invoice` by hand must supply it.

The Invoices page shows an "Export 4 invoices as CSV" link while listing 8 rows in the verifier's picture. That comes from existing code that filters what can be exported. This change did not touch it, and nobody checked why it says 4.
