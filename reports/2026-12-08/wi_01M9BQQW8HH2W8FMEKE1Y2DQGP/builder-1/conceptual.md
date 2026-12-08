## The problem

The dashboard shows how much money is outstanding. It shows how many invoices are overdue. It shows how many drafts exist. It does not show how many customers the owner bills. To find out, they had to open the Invoices page and count names by hand. The request asks for a "Customers" line next to Drafts. It also says the number must match the different customers on the Invoices page. The two screens must never disagree.

## The idea

Count the different customer names across the organisation's invoices. Show that number as one more line in the dashboard's existing list. The page has no separate customers table to read. On screen, a customer exists only as the name on an invoice. So "how many customers" means "how many different names appear on invoices". That is exactly what the Invoices page lets a person count.

## How it works, step by step

1. The dashboard loads the signed-in user's invoices. They are already limited to their own organisation.
2. A small helper, `customerCount`, collects the customer names into a set. A set drops repeats. The helper returns how many names remain.
3. The page prints that number under the label "Customers". It sits directly after Drafts.
4. Every invoice counts, whatever its status. A customer with only drafts or voids is still counted. This matches the Invoices page, which lists every status.

For the demo user this gives 3. Those are Northwind Traders, Globex Corporation and Initech.

## What we chose not to do

We did not add a database query that counts customers. A separate query could drift from what the Invoices page shows. It would also need its own organisation filter. We did not link the number to the Invoices page. We did not draw a chart. The request only asked for a line with a number. We did not count by email address. We did not invent customer ids. The page only displays names. We did not touch anything else on the dashboard.

## What to watch for

Two different customers who share a name count as one. One customer written two ways counts twice. Different capitalisation is an example. This is consistent with the Invoices page. But it is a limit of using names. If a real customer record is added later, this helper should switch to it. I confirmed the value 3 on the running app for the seeded data. I did not run the extra database scenarios by hand. The unit tests cover duplicate names and statuses.
