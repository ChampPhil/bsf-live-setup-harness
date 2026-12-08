## The problem

Alice runs Acme Studio and opens the dashboard. It shows how much is owed, how many invoices are late and how many are drafts. It does not say how many customers she bills. She has to count names on the invoices page.

## The idea

Count each customer once, however many invoices they have. Show that number on the dashboard next to the other totals. It uses the same invoices as the invoices page, so the two always agree.

## How it works, step by step

1. Alice opens the dashboard.
2. The page loads every invoice of her organisation, as it already did.
3. Each invoice now carries the id of its customer. The count is the number of different ids.
4. Two customers with the same name still count as two. One customer with a draft, a sent, a paid and a void invoice counts as one.
5. The page shows a new "Customers" line right after "Drafts". For the demo data it reads 3, matching the three names on the invoices page.

## What we chose not to do

- No way to add or manage customers.
- The count ignores the search box on the invoices page. It always covers all invoices.
- No new database query: the existing org-scoped one is reused.

## What to watch for

A customer with no invoices is not counted, because the count comes from invoices. If the page ever needs those customers, it needs its own query, scoped by organisation.

## A worked example from the demo data

The demo organisation, Acme Studio, has six invoices. They belong to three customers: Northwind Traders, Globex Corporation and Initech. Between them the invoices are drafts, sent, paid and void. Counting rows would say six. Counting names on the invoices page gives three. The new line says three, and it says so because it counts customer ids, not rows.

## Why ids and not names

The database does not forbid two customers sharing a name. If two different companies were both called "Acme", counting names would merge them and understate the total. Counting ids keeps them apart. The reverse also holds: one customer with four invoices of different statuses is still one customer.

## Why the count ignores status and search

The request asks for the number of customers in the organisation, and for it to match the invoices page. That page lists invoices of every status. So the count covers every status too. The search box on the invoices page narrows the list, but the dashboard has no search box, so the count stays at the full figure. Someone who searches for "north" and then returns to the dashboard still sees three.
