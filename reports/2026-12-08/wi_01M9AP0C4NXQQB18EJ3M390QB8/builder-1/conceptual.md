## The problem
Alice runs Acme Studio and opens the dashboard to see her totals. It shows what is owed, what is overdue and how many drafts she has. It does not say how many customers she bills. To find out, she opens the Invoices page and counts names by hand.

## The idea
Think of an address book next to a pile of bills. The new line counts the people in the address book who have at least one bill. It uses the same pile and the same rule as the Invoices page, so the two numbers cannot drift apart.

## How it works, step by step
1. Alice opens the dashboard.
2. The dashboard page asks the database layer for the number of customers with at least one invoice. It passes the organisation of the signed-in user.
3. The database counts each customer once, whatever the status of their invoices. Voided ones count too.
4. The page shows the number on a new line labelled "Customers", right after Drafts.
5. For the seeded organisation the number is 3: Northwind Traders, Globex Corporation and Initech.

## What we chose not to do
We did not count names from the invoice list. That list carries no customer id, and adding one would change existing types and tests. We did not count customers with no invoices, because the Invoices page never lists them. We added no link or chart.

## What to watch for
The dashboard number and the Invoices page agree only while both keep the same join and organisation filter. A future change to one must change the other. Customers without invoices are deliberately excluded.

Not observed: no video was recorded.

A short example shows why the details matter. Northwind Traders has two invoices, one sent and one draft. A naive count of invoices would say two. The new line counts Northwind once. Globex Corporation has a paid invoice and a void one, and it also counts once, because a void invoice is still a record that the customer was billed. Initech counts once as well. The total is three, which is also the number of different names a person sees in the Customer column on the Invoices page with no search typed in.

The line is a plain number on purpose. The request asked only for a count next to Drafts, so there is no link, no chart and no new page. The existing "See all invoices" link remains the only way out of the dashboard.
