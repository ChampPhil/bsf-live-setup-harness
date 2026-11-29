# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter the email and password of an account, and submit the form.
What proves it: The browser lands on /dashboard showing 'Welcome back, <name>'; a wrong password shows 'That email and password do not match an account.'
Signed in: no
How the sandbox tests it: Seeded demo user alice@acme.test signs in at /login; the session is minted as next-auth would.
Proved by the check: Sign-in

## Review the dashboard

How a person gets there: Signed in, open /dashboard.
What proves it: Outstanding amount, overdue count and drafts count are shown for the organisation, with a link to all invoices.
Signed in: yes
How the sandbox tests it: Open /dashboard with the minted session and read the org totals.
Proved by the check: Sign-in

## Browse invoices and open one

How a person gets there: From the dashboard click 'See all invoices', then click an invoice number.
What proves it: The invoices table lists number, customer, status, amount and due date; the invoice detail page at /invoices/<id> loads.
Signed in: yes
How the sandbox tests it: Open /invoices and see seeded INV-1001, then open its detail page.
Proved by the check: Postgres

## Send or pay an invoice

How a person gets there: On an invoice detail page, use the send or pay action button.
What proves it: The invoice status changes after the action and the page reflects it (pay goes through Stripe Checkout).
Signed in: yes
How the sandbox tests it: Send a draft invoice (email logged); pay goes to Stripe test mode.
Proved by the check: Stripe

## Export invoices as CSV

How a person gets there: On /invoices click 'Export N invoices as CSV'.
What proves it: A CSV file downloads containing the exportable invoices for the organisation.
Signed in: yes
How the sandbox tests it: Click export on /invoices and download the CSV of seeded sent/paid invoices.
Proved by the check: Postgres

## View billing settings

How a person gets there: Signed in, open /settings/billing.
What proves it: The page shows 'Signed in as <email>' and the Stripe publishable key component.
Signed in: yes
How the sandbox tests it: Open /settings/billing signed in and see the email and publishable key component.
Proved by the check: Stripe

## Sign out

How a person gets there: On the dashboard click the sign out button.
What proves it: The session ends and protected pages redirect to /login.
Signed in: yes
How the sandbox tests it: Click sign out on the dashboard and confirm /dashboard redirects to /login.
Proved by the check: Sign-in
