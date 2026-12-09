## Start here

The dashboard (`app/dashboard/page.tsx`) is a server-rendered page. A server-rendered page is built on the server and sent to the browser as finished HTML. This one loads the signed-in user, then loads that user's organisation's invoices. It turns the invoices into numbers and prints them in a definition list. A definition list is an HTML `dl` with `dt` labels and `dd` values.

This change adds one pure function, `customerCount`, in `lib/invoices.ts`. A pure function reads its input and returns a value. It touches no database and no network. The page calls it and prints the result.

Tests live in `lib/invoices.test.ts` and in a new file, `app/dashboard/page.test.ts`.

A request enters at the `/dashboard` route. It ends in the rendered list. No SQL, setting or environment variable changes.

Which file to open for what:

- To see what is counted, open `lib/invoices.ts`.
- To see where the number is shown, open `app/dashboard/page.tsx`.
- To see what is proven, open the two test files.

## lib/invoices.ts

This file holds small pure helpers for invoices. Examples are `isOverdue`, `outstandingCents` and `matchingCustomer`. The page and the Invoices page both call them.

Before, it had no way to count customers. The page would have needed its own loop.

Now it exports `customerCount(invoices)`. The body is one line: `new Set(invoices.map((inv) => inv.customerName)).size`. The `map` pulls the customer name from each invoice. A `Set` is a collection that keeps each value only once. Its `size` is therefore the number of different names.

Three things follow from that line:

- Comparison is exact. "Initech" and "initech" count as two names. A trailing space also makes a new name.
- Status is ignored. A customer whose only invoice is void still counts.
- A customer with no invoice is not counted, because the function only sees invoices. Its doc comment says this.

The doc comment follows the repo habit of describing each parameter in prose. The parameter is `readonly Invoice[]`, so the function cannot change the list it is given.

Why a helper and not inline code in the page? A helper can be unit tested without rendering anything. It also keeps the rule in one place.

## app/dashboard/page.tsx

This file is the dashboard page. It already called `requireUser()`, which returns the signed-in user or stops the request. It then called `listInvoices(user.orgId)`. That query filters on `org_id`, so only the user's own organisation's invoices come back.

Before, the list showed Outstanding, Overdue invoices and Drafts.

Now the import line also brings in `customerCount`. The list gets two new elements right after Drafts: `<dt>Customers</dt>` and `<dd data-testid="customers">{customerCount(invoices)}</dd>`.

The `data-testid` attribute is a hook for tests and browser scripts. It has no visual effect. The value is the plain number, with no link or chart inside it.

The page reuses the invoices it had already loaded. That means no extra query and no new place where an organisation filter could be forgotten. The existing three lines are not edited.

## lib/invoices.test.ts

This file tests the helpers in `lib/invoices.ts`. It builds invoices with a local `invoice(over)` helper that fills defaults and applies overrides.

The change adds `customerCount` to the import and a new `describe("customerCount")` block with four tests:

- A name repeated across several invoices counts once.
- Draft, sent, paid and void invoices each count their customer. The test builds four invoices, one per status, each with its own name, and expects 4.
- Two customer records with the same name but different `customerEmail` count once.
- An empty list gives 0.

Together they pin the rules from the plan: exact names, any status, and a safe empty case.

## app/dashboard/page.test.ts

This is a new file. It tests the page itself. An earlier attempt failed the coverage gate because no test ran the dashboard page.

The test has no browser. It replaces three imports with mocks: `requireUser`, `listInvoices` and the sign-out button. It then calls the page component as a plain async function. The result is a tree of React elements, not HTML.

A small `texts` function walks that tree and returns every string in it. That lets a test look for text without a DOM. The file also sets `React` as a global, because the test compiler uses the classic JSX transform that needs it in scope.

There are two tests:

- Four invoices with three different names. The test checks that `listInvoices` was called with the organisation id 7. It also checks that the text from "Drafts" onward is `Drafts, 2, Customers, 3, See all invoices`. That proves both the number and the position.
- An empty invoice list. The text reads `Customers, 0`.

## Across files

The order of events on each request is: check the user, load the invoices, compute the four values, render the list.

The empty state is covered. No invoices gives 0.

Organisation scope comes from `listInvoices`, not from the new code. The new code cannot widen it.

The search box on the Invoices page narrows a list on that page only. It cannot change the dashboard number.

No data is added, changed or removed. No setting is read.

## What was not tested

The verifier drove the real app against seeded Postgres as alice@acme.test. Every acceptance check held:

- The list order and the plain 3.
- Equality with the 3 distinct names on the Invoices page.
- `/invoices?q=Initech` left the dashboard at 3.
- A second organisation's Umbrella Corp left it at 3.
- A new customer with no invoices left it at 3, and a draft invoice made it 4.
- A second Initech with a void invoice did not raise it.
- Outstanding $1,349.00, Overdue 2 and Drafts 2 were unchanged.

The builder reported 43 tests passing across 12 files. The verifier saw no test removed or skipped.

Not covered: names that differ only by case or spacing, very large lists, and narrow screens. The page test uses mocks, so it never touches the database.
