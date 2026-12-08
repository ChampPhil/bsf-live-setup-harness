## The problem

The dashboard shows money and invoice counts but never says how many customers the organisation has. The person who asked wants a line called "Customers", next to Drafts. Its number must agree with the number of different customers on the Invoices page.

## The idea

Count customers by their database id. Invoices already load for the dashboard, so no extra query is needed. Each invoice just has to carry the id of its customer. The count is the number of different ids in the list.

## How it works, step by step

1. The invoice query now also selects the customer id.
2. The page loads every invoice for the signed-in user's organisation, as before.
3. A small function puts the ids in a set and returns its size.
4. The page prints that number under a "Customers" label, right after Drafts.

For the demo organisation there are six invoices across three customers, so the page shows 3. The Invoices page lists those same three names.

## What we chose not to do

We did not count names. Two different customers may share a name, and one customer is never split in two by an id. We did not add a new query or a database change, since the column already exists. We did not make the number follow the search box on the Invoices page; it always covers every invoice. We did not add any way to create or edit customers.

## Why this shape

The smallest honest answer is one new field and one small function. The dashboard already has the list in hand, so it costs nothing at run time. Counting in the page, rather than in the database, keeps the rule in one tested place. It also keeps the organisation filter in the single query that already has it. A new query would be a new place to forget that filter.

A reader should know that the match with the Invoices page holds because both read the same list. The Invoices page shows a name per row. The dashboard counts ids over the same rows.

## What to watch for

A customer with no invoices at all is not counted, because the count comes from invoices. If the owners want those included, a separate customer query would be needed. Drafts and voided invoices do count. The number is plain text and has no link. Check that the new field is present in any other code that builds an invoice by hand.
