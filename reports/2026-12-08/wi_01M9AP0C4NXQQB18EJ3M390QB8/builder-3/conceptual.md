## The problem

Alice runs a small studio and opens the dashboard each morning. It shows what is owed, what is overdue and how many drafts she has. It does not say how many customers she bills. To find out, she opens the Invoices page and counts names by hand.

## The idea

Think of the dashboard as a summary card. We add one more fact to the card: the number of customers. The number is counted the same way the Invoices page picks its rows, so the two cannot disagree.

## How it works, step by step

1. Alice opens the dashboard. The server checks who she is and which organisation she belongs to.
2. The server asks the database for the number of different customers who have at least one invoice in that organisation.
3. The page prints that number under the label "Customers", right after Drafts.
4. For the sample organisation, Northwind, Globex and Initech each have invoices, so the page shows 3.

## What we chose not to do

We did not count the rows of the invoice list. One customer can have many invoices, and the list does not carry a customer id. We did not count every customer record either, because customers with no invoices never appear on the Invoices page. The number would then differ from that page.

## What to watch for

The count and the Invoices page must keep using the same rule. If the Invoices page ever hides void invoices or lists customers with no invoices, this query must change with it.

## Why the number is built this way

The user asked for a number that matches the Invoices page. The safest way to promise that is to reuse that page's own rule instead of writing a new one. The Invoices page shows a customer only when that customer has an invoice. Void invoices are shown too. So the count follows the same rule: a customer counts if they have any invoice, in any state.

A second reason is trust. A dashboard number that disagrees with the page it links to makes people stop believing both. Using one shared rule removes that risk.

The change is small on purpose. It adds one question to the database and one line to the page. No screens, links or charts were added, and no existing figure moved.

Someone reading the dashboard later will see the same figure the Invoices page supports, with no extra explanation needed.
