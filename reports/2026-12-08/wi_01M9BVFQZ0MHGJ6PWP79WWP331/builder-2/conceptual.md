## The problem

The Ledgerly dashboard shows a small summary of an organisation's billing: how much is outstanding, how many invoices are overdue and how many are drafts. The person who asked wanted one more figure there, the number of customers in their organisation. Until now the only way to learn that was to open the Invoices page. There you had to count the distinct names by hand. That is slow. It is easy to get wrong when several invoices share a customer.

## The idea

Add a "Customers" line directly after Drafts on the dashboard. The number is the count of distinct customers that appear on the organisation's invoices, whatever status those invoices have (draft, sent, paid or void). Because it is derived from the same list of invoices the Invoices page shows, the two always agree. For the seeded demo organisation, Acme Studio, there are six invoices spread across three customers, so the line reads 3.

## How it works, step by step

1. The dashboard already loads every invoice of the signed-in user's organisation through one organisation-scoped query. We reuse that call, so nothing new reads the database and no organisation boundary can be missed.
2. The invoice record did not carry the customer's id, only the name. Names are not unique in the database, so counting names could merge two different customers. The query now also selects the customer id, and the invoice type has a new customerId field.
3. A small pure function, customerCount, turns a list of invoices into the number of distinct customer ids. An empty list gives 0.
4. The dashboard page calls it and renders the result as plain text in a definition-list entry labelled Customers, marked with a test id so it can be found reliably.

## What we chose not to do

We did not add any way to create or manage customers; that is a separate feature. We did not make the count follow the search box on the Invoices page: the dashboard figure always covers every invoice, so searching never changes it. We did not add a new query, a database migration or a setting, since the existing data already answers the question.

## What to watch for

The figure counts customers who have at least one invoice. A customer record with no invoices would not be counted, because the dashboard only sees invoices. In the demo data every customer has invoices, so this does not show up. Also, the invoice type gained a required field, so any code that builds an invoice by hand, such as test fixtures, needs the new customerId; the two typed fixtures were updated.
