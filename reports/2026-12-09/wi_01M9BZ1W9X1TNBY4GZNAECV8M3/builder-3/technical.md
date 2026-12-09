## Start here

Three parts are involved. `lib/invoices.ts` holds the pure helpers for a list of invoices. It now also holds `customerCount`. `app/dashboard/page.tsx` is the signed-in dashboard page; it already loads every invoice of the user's organisation and renders summary numbers. The tests, `lib/invoices.test.ts` and `app/dashboard/page.test.ts`, check the helper and the page. Nothing else is touched: there is no new SQL, no new dependency, no schema change and no new setting.

## What changed, file by file

### lib/invoices.ts

A new exported function, `customerCount(invoices)`, returns how many different customers appear in the list it is given. It builds a `Set` of each invoice's `customerName` and returns the size of that set. Names are compared exactly, which is the same thing the Invoices page shows in its Customer column, so the two numbers agree by construction. Money is not involved, so the integer-cents rule does not apply here. The function has a doc comment describing the parameter in prose, as the other helpers in this file do. It uses no `any` and no queries, so the rule that every query is scoped by `org_id` is untouched: the list it counts was already produced by `listInvoices(user.orgId)`.

### app/dashboard/page.tsx

The page imports `customerCount` and renders one more definition-list pair straight after Drafts: a `<dt>Customers</dt>` and a `<dd data-testid="customers">` holding the number. It is a plain number, with no link and no chart. The existing Outstanding, Overdue and Drafts rows are unchanged, and the page does not make an extra database call; it reuses the `invoices` array it already had. The page calls no Stripe or Resend code. The session is still checked with `requireUser()` and the org comes from the session, not from a form field.

### lib/invoices.test.ts

Unit tests for `customerCount` cover four cases. A name repeated over several invoices counts once. Invoices in every status (draft, sent, paid, void) count their customer. Two customer records with one name but different emails count once. The Invoices page shows them as the same name. An empty list gives 0.

### app/dashboard/page.test.ts

This test renders the dashboard with a stubbed user and invoice list. It checks that the Customers value is present and correct. So the page wiring is covered, and not only the helper.

## Why it is shaped this way

Counting from the invoices already loaded keeps the number identical to what the Invoices page can show, and it keeps org scoping in one place. A separate `SELECT COUNT(*)` on customers would also count customers with no invoices, which the Invoices page can never display, so the two numbers could disagree.

## Previous attempt

The code from the earlier attempt was kept unchanged. That attempt was rejected only because its video was blank. This attempt waited for the app to answer, loaded the test user's session, and recorded the invoices page followed by the dashboard. The recording and two screenshots are attached.

## What was not tested

Some scenarios were not run on the live app. They insert extra rows into the sandbox database. Examples are a second organisation, a customer with no invoices, and a duplicate name with a void invoice. Unit tests cover them.

The sandbox data differs from the seed script. The dashboard showed Drafts 1 and Outstanding $3,449.00. So those figures were not compared with main. The browser console showed only a missing favicon 404. The full `npm test` run passed with 43 tests.
