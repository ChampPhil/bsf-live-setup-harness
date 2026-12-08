## The problem

Alice runs the books for Acme Studio. She opens the dashboard to see how the business stands. It shows what is owed, what is late and how many drafts she has. It does not say how many customers she bills. She has to open the invoices page and count names by eye.

## The idea

Think of the invoice list as a stack of bills. Each bill has a customer name on it. To count customers, write each name once and ignore repeats. The dashboard now does this with the invoices it already loads, and shows the total.

## How it works, step by step

1. Alice opens the dashboard.
2. The page loads every invoice that belongs to her organisation. It did this before.
3. A new helper, `customerCount`, collects the customer names into a set. A set keeps each name once.
4. The size of that set is shown on a new line, "Customers", right after "Drafts".

For the seeded data, three names appear (Northwind Traders, Globex Corporation, Initech). The invoices page shows the same three names, so the numbers agree.

## What we chose not to do

- No customers page, no link from the number and no chart.
- No way to add customers. The app has none today.
- No new database query. Counting the invoices already in hand keeps the dashboard and the invoices page in agreement.

## What to watch for

A customer with no invoices is not counted, because the list comes from invoices. Two customers with the exact same name count as one. Matching is exact, so "initech" and "Initech" count twice. If the invoices page later changes how it shows customers, this count must follow.

## Why the count comes from invoices

The only place customers show up in the app today is on invoices. The invoices page lists the customer name for every invoice in the organisation. If the dashboard counts the same list the same way, the two pages cannot drift apart. A customer who has been created but has no invoice yet appears on neither page, so neither page counts them.

## A second example

Suppose Acme Studio adds a fourth customer, Acme Studio Ltd, but has not billed them yet. The dashboard still shows 3. The moment a draft invoice is made for that customer, the dashboard shows 4, and the invoices page shows four names. Searching the invoices page for one customer does not change the dashboard, because the dashboard always looks at every invoice, not the searched ones.
