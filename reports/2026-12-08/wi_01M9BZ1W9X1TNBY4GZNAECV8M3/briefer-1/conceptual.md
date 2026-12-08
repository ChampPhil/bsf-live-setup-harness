## The problem

Alice runs billing for her company. She opens the dashboard each morning. It shows how much money is outstanding, how many invoices are overdue and how many are drafts.

It does not say how many customers she bills. To find out, she must open the invoices page and count the different names in the Customer column. That is slow and easy to get wrong.

## The idea

Think of the dashboard as a small scoreboard. Add one more dial to it: "Customers".

The dial counts each name once, however many invoices carry it. The dashboard already holds the list of invoices. So the dial just counts the different names on that list. It needs no new lookup.

## How it works, step by step

1. Alice opens the dashboard. The page loads every invoice of her organisation with `listInvoices(user.orgId)`. That function only returns invoices for the signed-in organisation.
2. The page already uses that list for the other three figures.
3. The new helper `customerCount` (`lib/invoices.ts`) takes the list. It collects the customer names into a set. A set keeps each value only once. The helper returns the size of the set.
4. The page shows that number under a new "Customers" label, straight after Drafts. The value carries `data-testid="customers"`, a marker that tests use to find it.
5. For Alice's seeded data the number is 3: Northwind Traders, Globex Corporation and Initech. The builder's picture shows Customers 3.

The count includes invoices in every status: draft, sent, paid or void.

## What we chose not to do

We did not count customer records in the database. That would need a new query. It could also disagree with the invoices page, because a customer with no invoices never shows there. The request said the two must match.

We did not match names loosely. Two customers called "Initech" count once. Different spellings would count twice.

We did not add a link or a chart. The spec asks for a plain number.

## What to watch for

The number is only as right as the invoice list. If `listInvoices` ever stopped filtering by organisation, this figure would leak another organisation's customers.

The count is by name. Two real customers who share a name look like one. That is a choice made to match the invoices page.

A customer who exists but has no invoices is invisible here. This is on purpose, but users may expect otherwise.

Checking is thin. No verifier report exists. The only picture is the builder's. It shows Customers 3, but also Outstanding $3,449.00 and Drafts 1. The spec expects $1,349.00 and Drafts 2 for the seeded data. The diff does not touch those lines, so this may be different data in the run. Nobody has confirmed that. A person should check it before merging.
