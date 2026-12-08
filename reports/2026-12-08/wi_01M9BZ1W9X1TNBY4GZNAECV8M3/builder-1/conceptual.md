## The problem

Someone running their business on Ledgerly opens the dashboard to see where things stand. They see money owed, overdue invoices and drafts. They cannot see how many customers they bill. They have to open the invoices page and count names by eye.

## The idea

Count the different customer names on the invoices the dashboard already loads. Show that number under Drafts. The dashboard and the invoices page then agree, because both read from the same list of invoices.

## How it works, step by step

1. The dashboard loads every invoice of the signed-in person's organisation. It already did this.
2. A new helper, `customerCount`, puts each invoice's customer name into a set. A set keeps each name once.
3. The size of that set is the number of customers. Names are compared exactly.
4. The dashboard shows it as a line called Customers, right after Drafts.

For the seeded organisation this reads 3: Northwind Traders, Globex Corporation and Initech.

## What we chose not to do

We did not write a new database query. A customer who has no invoices is not counted, which matches what the invoices page can show. We did not add a link, a chart, or any way to manage customers.

## What to watch for

The number counts customers that have at least one invoice. If a customers page is added later, this definition must be revisited. Two customers with the same name count once.

## Why this shape

The invoices page lists one row per invoice, and each row carries a customer name. Someone who counts the different names in that Customer column gets a number. The request says the dashboard must match that number. The safest way to match it is to count the same thing, from the same list, rather than ask the database a second question that might be answered differently.

Consider the seeded organisation, Acme Studio. It has six invoices spread over three customers. Northwind Traders appears on several rows. Counting rows would give six. Counting names gives three. Three is what a person sees when they scan the column, so three is what the dashboard shows.

## Cases worth knowing

A customer record with no invoices never appears on the invoices page, so it is not counted. The moment that customer gets even a draft invoice, the count goes up by one. A customer in another organisation is never counted, because the dashboard only loads its own organisation's invoices. The search box on the invoices page does not change the dashboard, because the dashboard loads the full list.
