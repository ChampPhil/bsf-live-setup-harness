## The problem

The dashboard gives a quick picture of an organisation: how much is outstanding, how many invoices are overdue, and how many are drafts. It did not say how many customers the organisation has. The person who asked wanted a line called "Customers" next to Drafts. They wanted the number to match the different customers visible on the Invoices page. That way the two screens never disagree.

## The idea

Count the distinct customer names among the invoices the dashboard already loads. The Invoices page shows a customer name for every invoice, so counting distinct names over the same list gives a number a person can verify by eye on that page. This is the simplest definition that is guaranteed to match.

## How it works, step by step

1. A signed-in user opens the dashboard.
2. The page checks the session and loads every invoice that belongs to the user's organisation, as it did before.
3. A small helper, `customerCount`, walks the invoices, collects each customer name into a set, and returns the size of the set.
4. The page shows that number under a "Customers" label directly after Drafts, as plain text.
5. Because the number comes from the same list as the other figures, it is always limited to the user's own organisation, and it does not change when someone filters the Invoices page.

## What we chose not to do

We did not run a separate database count of customers. That would include customers who have no invoices yet, who are invisible on the Invoices page, so the dashboard could say 4 while the Invoices page shows 3. We also did not add a link or a chart. We did not add a customers page. We did not add any way to manage customers. The request did not ask for them, and the app has none today.

## What to watch for

The count is by exact customer name. Two customer records that happen to share a name count as one, matching what the Invoices page displays. A customer who has no invoices does not count until they get one, including a draft. If the app later gains a customers page, this definition may need to be revisited so the two stay consistent. The sandbox could not be arranged for every edge case on the live app, so those are covered by unit tests.

A reviewer can check the result in a minute. Sign in, open the Invoices page, and count the different names in the Customer column. Then open the dashboard and compare. The two numbers should be equal. Searching on the Invoices page narrows that list but must not change the dashboard figure. The helper is a pure function, so it is easy to test and has no side effects.
