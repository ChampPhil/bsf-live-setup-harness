## Start here

The change touches the data type for an invoice, the query that loads invoices, one pure helper, the dashboard page and its tests. The dashboard calls the organisation-scoped listInvoices function in lib/invoice-repo.ts, which returns Invoice values defined in lib/invoices.ts. The new customerCount helper lives next to the other invoice helpers there, and app/dashboard/page.tsx renders its result.

## File by file

**lib/invoices.ts.** The Invoice interface gains a customerId field, a number or string matching the existing id type. A new exported function customerCount takes a list of invoices and returns the size of a Set built from their customerId values. It is pure, performs no I/O and has a doc comment in the same prose style as its neighbours such as outstandingCents. It lives here because every other invoice calculation does, and pure functions are trivial to unit test.

**lib/invoice-repo.ts.** The listInvoices query already joins customers and filters with WHERE i.org_id = $1. It now also selects i.customer_id, and the row mapper copies it into customerId. No new query was added, so the rule that every query is scoped by org_id is still satisfied by the same single clause. Money handling is untouched and remains integer cents.

**app/dashboard/page.tsx.** After the Drafts dt and dd pair we render a dt reading Customers and a dd with data-testid="customers" containing customerCount(invoices). It is plain text: no link, icon or chart. The page still goes through lib/ for data and the session is still checked by requireUser with the user's orgId.

**lib/invoices.test.ts.** The invoice() fixture default gets a customerId so it satisfies the stricter type. New tests cover three cases. Two invoices with the same customerName but different customerId count as 2. Invoices of every status for one customerId count as 1. An empty list gives 0.

**lib/email.test.ts.** The typed Invoice fixture gets a customerId so the strict TypeScript check still passes. No assertions changed.

**app/dashboard/page.test.ts.** New file following the mock-and-texts pattern of app/invoices/page.test.ts. It mocks requireUser to orgId 7 and mocks listInvoices. It checks listInvoices is called with 7 only. It checks Customers appears immediately after the Drafts value. It checks 3 invoices over 2 customers renders 2. It checks the dd has no link child.

## Verification done

The full vitest suite passes (12 files, 42 tests). I used the running app, signed in as the seeded user. /dashboard showed Outstanding, Overdue invoices, Drafts, Customers. Customers read 3. The dd innerHTML was exactly 3. /invoices listed six rows with three distinct customers. A short recording and two screenshots are attached. The only console entry was a favicon 404 unrelated to this change.

## Why no other files changed

No migration was needed because invoices.customer_id already exists as a NOT NULL foreign key to customers. No environment setting was added, so .env.example is untouched. No page component calls Stripe or Resend, and none was changed to do so. The type narrowing rule is respected as no any was introduced.

## What was not tested

The /invoices?q=north search case was not re-run in the browser; it holds by construction because the dashboard never reads the search term. Lint and a separate type check command were not run beyond the vitest suite. Other organisations' data was not exercised.
