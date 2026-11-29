# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter alice@acme.test and the demo password, submit; a wrong password shows an error instead.
What proves it: The browser lands on /dashboard showing the signed-in user's data.
Signed in: no
How the sandbox tests it: Boot seeds alice@acme.test; browser submits /login with the demo password and lands on /dashboard.
Proved by the check: Sign-in

## Check the dashboard

How a person gets there: Signed in, open /dashboard.
What proves it: The page shows the outstanding amount and the count of overdue invoices.
Signed in: yes
How the sandbox tests it: Open /dashboard with the minted session and read outstanding and overdue figures.
Proved by the check: Sign-in

## Browse invoices and export CSV

How a person gets there: Signed in, open /invoices and click 'Export N invoices as CSV'.
What proves it: The list shows the org's invoices and the downloaded CSV contains only sent and paid invoices.
Signed in: yes
How the sandbox tests it: Open /invoices with the session, see seeded INV-1001, click the CSV export.
Proved by the check: Postgres

## Send a draft invoice

How a person gets there: Signed in, open a draft invoice at /invoices/<id> and click send.
What proves it: The invoice status becomes sent and the customer email appears in the server log.
Signed in: yes
How the sandbox tests it: Open draft INV-1004 and click send; status becomes sent and the email line is in the server log.
Proved by the check: Postgres

## Pay an invoice by card

How a person gets there: Signed in, open a sent invoice and click pay with card, completing Stripe Checkout.
What proves it: The browser is redirected to Stripe Checkout and, after the webhook, the invoice shows as paid.
Signed in: yes
How the sandbox tests it: Open a sent invoice and click pay; Checkout session is created with the Stripe test key and the browser is redirected. The webhook is not exercised.
Proved by the check: Stripe test mode

## View billing settings

How a person gets there: Signed in, open /settings/billing.
What proves it: The page shows whether Stripe is connected, based on the publishable key in the bundle.
Signed in: yes
How the sandbox tests it: Open /settings/billing with the session and read the Stripe connected state.
Proved by the check: Stripe test mode
