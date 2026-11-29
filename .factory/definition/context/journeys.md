# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter the seeded demo email and password, submit; a wrong password shows an error instead.
What proves it: After submitting valid credentials the person lands on a signed-in page (/dashboard) and a sign-out button is visible; a wrong password stays on /login with an error message.
Signed in: no
How the sandbox tests it: Seed creates alice@acme.test; the browser submits /login with the demo password and lands on /dashboard.
Proved by the check: Sign-in

## Check the dashboard

How a person gets there: Signed in, open /dashboard.
What proves it: The page shows the outstanding amount and the count of overdue invoices.
Signed in: yes
How the sandbox tests it: Open /dashboard with the minted session and read the welcome and totals.
Proved by the check: Sign-in

## Browse invoices

How a person gets there: Signed in, open /invoices.
What proves it: The list shows the organisation's invoices, including seeded ones, with their status.
Signed in: yes
How the sandbox tests it: Open /invoices with the session; seeded INV-1001 must be listed.
Proved by the check: Postgres

## Export invoices as CSV

How a person gets there: On /invoices, click the Export N invoices as CSV link.
What proves it: A CSV downloads containing only sent and paid invoices, matching the N in the link.
Signed in: yes
How the sandbox tests it: Click the export link on /invoices; the CSV holds sent and paid seeded invoices.
Proved by the check: Postgres

## Send a draft invoice

How a person gets there: Open a draft invoice at /invoices/<id> and click send.
What proves it: The invoice status changes to sent and the customer email appears in the server log (EMAIL_TRANSPORT=log).
Signed in: yes
How the sandbox tests it: Open seeded draft INV-1004, click send; status becomes sent and the email is logged.
Proved by the check: Postgres

## Pay an invoice by card

How a person gets there: Open a sent invoice at /invoices/<id> and click pay with card.
What proves it: The person is redirected to Stripe Checkout; after the Stripe webhook arrives at /api/webhooks/stripe the invoice shows as paid.
Signed in: yes
How the sandbox tests it: Open a sent invoice and click pay; the redirect to Stripe Checkout uses the test secret key. The webhook is not sent.
Proved by the check: Stripe

## See billing connection status

How a person gets there: Signed in, open /settings/billing.
What proves it: The page states whether Stripe is connected, based on the publishable key built into the browser bundle.
Signed in: yes
How the sandbox tests it: Open /settings/billing; it must say Stripe is connected in test mode.
Proved by the check: Stripe
