## The problem

Ledgerly is an invoicing app. After signing in, a person lands on the dashboard. It is a short summary page with three figures: how much money is still owed, how many invoices are overdue, and how many invoices are still drafts.

Take Alice, who runs Acme Studio. She bills Northwind Traders, Globex Corporation and Initech. She opens the dashboard and sees money and invoice counts. She cannot see how many customers she bills. To find out, she has to open the Invoices page, scan the Customer column, and count the different names by hand. Several rows repeat the same name, so the count is easy to get wrong.

## The idea

Think of the dashboard as a small noticeboard. It already has three notes pinned to it. We pin a fourth note that reads "Customers" with one number.

The number counts people, not invoices. Picture a stack of invoices. Sort them into piles, one pile per customer. The number of piles is the answer. A customer with five invoices still makes one pile. A customer who only has a void invoice still makes a pile, because that invoice still exists on the Invoices page. A customer with no invoices at all makes no pile, because there is nothing to put in it.

## How it works, step by step

1. Alice opens the dashboard. The page asks who she is and which organisation she belongs to.
2. The page loads every invoice of that organisation, in any status. It already did this to work out the other three figures. No new request to the database is made.
3. Each invoice now carries the identity number of its customer (`customerId`). Before this change it carried only the customer's name and email. Names are a poor way to count, because two different customers can share a name.
4. The page puts all the identity numbers into a set. A set is a list that keeps each value only once.
5. The size of the set is the customer count. The page shows it as a plain number on a new line called "Customers", straight after Drafts.
6. For the seeded Acme Studio data the result is 3. The Invoices page shows the same three names.

## What we chose not to do

We did not add a database query that counts customers directly. That would also count customers with no invoices, and the number would then disagree with the Invoices page. The request said the two must match.

We did not count by customer name. Two different customers with the same name would collapse into one.

We did not add a link, a chart or a helper function. The request asked for one line with one number, and the whole calculation is a single line of code.

## What to watch for

The dashboard count and the Invoices page agree only because both read the same list of invoices. If a later change filters one of these lists, the numbers will drift apart.

Every query must stay limited to the signed-in person's organisation. The new field comes from the same limited query, so another organisation's customers never reach the count.

Any new code that builds an invoice record by hand, including in tests, must now supply `customerId`. The type checker enforces this.
