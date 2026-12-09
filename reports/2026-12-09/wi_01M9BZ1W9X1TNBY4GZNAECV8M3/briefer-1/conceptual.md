## The problem

Alice runs her billing from Ledgerly. She opens the dashboard and sees three lines: Outstanding, Overdue invoices and Drafts.

She also wants to know how many customers she bills. Today she must open the Invoices page and count the different names in the Customer column. With six invoices and three names, that is easy to get wrong. The more invoices, the worse it gets.

## The idea

Think of a guest list with repeats. Anyone who appears several times is still one guest.

The dashboard already holds every invoice for Alice's organisation. We take the customer name from each one, drop repeats, and show how many names are left. The result is one more line, called Customers, after Drafts.

## How it works, step by step

1. Alice opens the dashboard page (`app/dashboard/page.tsx`). It checks who she is and which organisation she belongs to.
2. It loads all invoices for that organisation with `listInvoices`. That query only returns that organisation's rows, so other organisations never leak in.
3. It already used the list for the other three lines. It now also passes the list to a new helper, `customerCount` (`lib/invoices.ts`).
4. `customerCount` collects every customer name into a set, a collection that keeps each value once. It returns the size of that set.
5. The page prints a new term, "Customers", and the number. The number is plain text with a test hook, `data-testid="customers"`, so tests can find it.

For the seeded data: Northwind Traders, Globex Corporation and Initech appear across six invoices. The result is 3.

## What we chose not to do

- No new database query. The invoice list is already loaded, so no extra work and no new place to forget the organisation filter.
- No link and no chart. The request asked only for a line with a number.
- No smart matching. "Initech" and "initech" would count as two. The request asked for the same number as the Invoices page, which compares exact names.
- No count of customers who have no invoices. The data source never returns them.

## What to watch for

- The dashboard and the Invoices page agree only because both read names from the same invoice list. If either starts using another source, the numbers can drift apart.
- Customers are identified by name alone. Two real customers who share a name will count as one.
- Anyone who changes `listInvoices` to include customers without invoices changes this number too.
- The verifier checked each acceptance check against a real database: the count of 3, a search on the Invoices page, a second organisation, a customer without invoices, and a same-name customer. All held.
- The verifier's notes mention a `.gitignore` change, but it is not in the change's file list. I could not confirm it.
