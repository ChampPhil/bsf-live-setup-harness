## Start here

The dashboard page (`app/dashboard/page.tsx`) loads invoices with `listInvoices` (`lib/invoice-repo.ts`). That function runs one SQL query scoped by `org_id`. Pure helpers in `lib/invoices.ts` turn the list into totals. This change adds a customer id to each invoice and a helper that counts distinct ids.

## lib/invoice-repo.ts

Before, the query joined `customers` but did not select the customer's id. Now it selects `i.customer_id` and maps it to `customerId`. The `org_id` filter is unchanged.

## lib/invoices.ts

The `Invoice` interface gains `customerId`. A new pure function `customerCount(invoices)` returns the size of a `Set` of those ids. An empty list gives 0.

## app/dashboard/page.tsx

After the Drafts `dd`, the page renders a `dt` "Customers" and a `dd` with `data-testid="customers"` holding `customerCount(invoices)`. It is plain text, with no link.

## lib/invoices.test.ts

The `invoice()` fixture gets a default `customerId`. New tests cover same name with different ids (2), many invoices for one id (1), and an empty list (0).

## lib/email.test.ts

The typed `Invoice` fixture gets `customerId` so it still type-checks. No assertion changed.

## app/dashboard/page.test.ts

New test in the style of the invoices page test. It mocks the session and `listInvoices`, checks the call uses only the org id, checks "Customers" follows the Drafts value, and checks the count and the absence of a link.

## How the data flows, in order

A signed-in user requests `/dashboard`. The page is a server component. It first calls `requireUser`, which re-checks the session and returns the user with their `orgId`. It never reads the organisation from a form field. It then calls `listInvoices(user.orgId)`. That query filters on `i.org_id = $1`, so only that organisation's invoices come back, which satisfies the project rule that every query is scoped by organisation. The page passes the list to the existing helpers for outstanding money, overdue count and draft count, and now also to `customerCount`.

## Why a Set of ids

`customerCount` builds `new Set(invoices.map((i) => i.customerId))` and returns its `size`. The `customer_id` column is a non-null foreign key to `customers(id)`, so every invoice has one. The `customers.name` column has no uniqueness constraint, so names are not a safe key. The function is pure: it reads nothing but its argument, so unit tests need no database.

## Empty and error states

With no invoices the set is empty and the page shows 0. A customer who has no invoices is not counted, because nothing links them to the list. If the query fails, the page fails as it did before. No new error path was added.

## Data and settings

No migration is needed, because `customer_id` already exists on `invoices`. No environment variable is added. Money handling is untouched, so amounts remain integer cents.

## Typing consequences

Because `customerId` is now a required field of `Invoice`, every typed fixture must supply it. That is why the two existing test files were edited. The project config is strict and type-checks test files, so a missing field would fail the type check. No assertion in those files was changed.

## What was not tested

I opened the running app as the demo user: the dashboard shows 3 and the invoices page lists 3 distinct names. I did not run the search case (`/invoices?q=north`) in a browser. The only console error seen was a missing favicon.
