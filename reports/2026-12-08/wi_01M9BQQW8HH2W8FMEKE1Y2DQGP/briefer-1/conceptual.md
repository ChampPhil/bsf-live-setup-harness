## The problem

Ledgerly is an invoicing app. Its dashboard is the first page an owner sees after signing in.

It shows three numbers: money outstanding, overdue invoices and drafts. It does not say how many customers the business has.

An owner who wants that number must open the Invoices page and count names by hand. The demo user, Alice, has six invoices but only three customers. Counting rows would give the wrong answer.

## The idea

Take the invoices the dashboard already loads. Collect each customer name into a bag that keeps only one copy of each name. Then report how many names are in the bag.

Because the Invoices page shows the same invoices, anyone counting names there gets the same number.

## How it works, step by step

1. Alice opens the dashboard. The page asks who she is and which organisation she belongs to.
2. The page loads her organisation's invoices. This is the same list as before, so only her organisation's data is used.
3. A new helper, `customerCount`, reads the customer name on each invoice and counts the different ones. Alice's six invoices carry three names.
4. The page adds a "Customers" line after "Drafts". It shows 3 as plain text, with no link and no chart.

The verifier saw all of this with the demo data. It also saw the number stay 3 after it added another organisation's customers, a second customer called Initech, and a customer with no invoices.

## What we chose not to do

We did not write a new database query. The existing list already limits results to the organisation. A second query would need its own check and could drift from the Invoices page.

We did not count customer records directly. That would count customers who have no invoices, and would not match what a person counts on the Invoices page.

We did not add a link or chart. The request asked for a plain line.

## What to watch for

The count follows names, not customer identity. Two real customers with the same name count once. If the product ever allows that, the dashboard and the Invoices page must change together.

A customer appears in the count only after their first invoice.

The spec asked for a run of the two new test files. The verifier did not run it. The tests were only seen being added, so treat them as unrun until someone runs them.

One unrelated oddity showed in the Invoices picture. The export link reads "Export 3 invoices as CSV" while six rows are listed. This change did not touch it.
