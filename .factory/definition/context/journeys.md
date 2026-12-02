# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter alice@acme.test and the demo password, submit; wrong passwords show an error.
What proves it: Lands on the dashboard signed in; a wrong password stays on /login with an error message.
Signed in: yes
How the sandbox tests it: sign_in mints a session JWT for the seeded alice@acme.test; the walkthrough opens /login for the form and uses the session for the rest.
Proved by the check: next-auth sign-in

## See what is outstanding on the dashboard

How a person gets there: Signed in, open /dashboard.
What proves it: Page shows the outstanding amount and the count of overdue invoices.
Signed in: yes
How the sandbox tests it: Open /dashboard signed in against the seeded database and read Outstanding and Overdue.
Proved by the check: next-auth sign-in

## Browse invoices

How a person gets there: Signed in, open /invoices.
What proves it: The list shows the org's invoices and each links to its detail page.
Signed in: yes
How the sandbox tests it: Open /invoices signed in; seeded invoices INV-1001..1006 come from Postgres.
Proved by the check: Postgres

## Export invoices as CSV

How a person gets there: On /invoices, click Export N invoices as CSV.
What proves it: A CSV downloads containing only sent and paid invoices.
Signed in: yes
How the sandbox tests it: Click the export link on /invoices and inspect the CSV from the seeded data.
Proved by the check: Postgres

## Send a draft invoice

How a person gets there: Open a draft invoice at /invoices/<id> and click send.
What proves it: Invoice status becomes sent and the email appears in the server log.
Signed in: yes
How the sandbox tests it: Open seeded draft INV-1004, click send; the email is printed to the server log (log transport).
Proved by the check: Postgres

## Pay an invoice by card

How a person gets there: Open a sent invoice and click pay, which redirects to Stripe Checkout; Stripe then calls the webhook.
What proves it: After checkout completes the invoice shows as paid.
Signed in: yes
How the sandbox tests it: Click pay on a sent invoice; checkout session is created with the Stripe test key. Completion/webhook is not exercised.
Proved by the check: Stripe

## Check Stripe connection in billing settings

How a person gets there: Signed in, open /settings/billing.
What proves it: Page shows whether Stripe is connected based on the publishable key.
Signed in: yes
How the sandbox tests it: Open /settings/billing signed in; shows test mode from the publishable key.
Proved by the check: Stripe
