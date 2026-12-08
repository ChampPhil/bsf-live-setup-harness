## The problem

Alice opens the dashboard of her company's invoicing app. It shows money owed, overdue invoices and drafts. It does not say how many customers she bills. She has to open the Invoices page and count names by eye.

## The idea

Ask the database the same question the Invoices page asks, but count the different customers instead of listing invoices. Because both use the same question, the numbers agree.

## How it works, step by step

1. Alice opens the dashboard. The page finds her organisation from her sign-in session.
2. The page asks the database for the number of different customers that have at least one invoice in that organisation (`countInvoicedCustomers` in `lib/invoice-repo.ts`).
3. The page shows the number as a new "Customers" line directly after "Drafts".
4. For the sample organisation the number is 3: Northwind Traders, Globex Corporation and Initech.

## What we chose not to do

We did not count customers from the invoice list in code. The invoice records carry no customer id, so two customers with the same name could be merged. We did not count customers with no invoices, because the Invoices page cannot show them.

## What to watch for

If the Invoices page ever filters out some invoices by default, this count must change with it. Any new query must stay limited to one organisation.

## A worked example

Take the seeded organisation, Acme Studio. It has six invoices. Northwind Traders has two (one sent, one draft). Globex Corporation has two (one paid, one void). Initech has two (one sent, one draft). A person counting invoices would say six. A person counting customers would say three.

The new line must say three. If it counted invoices it would say six. If it counted only customers with open invoices, the void-only case would change the answer. So the rule is simple: one customer counts once, whatever the status of their invoices, as long as they have at least one invoice.

## Why the Invoices page is the reference

The Invoices page is where people already see their customers. When the dashboard disagrees with it, people lose trust in both pages. Using the same join and the same organisation filter in one query keeps the two pages tied together. A customer who exists but has never been invoiced does not appear on the Invoices page, so the dashboard does not count them either.

A later change that adds a customer id to the invoice record could let the page drop this extra query.
