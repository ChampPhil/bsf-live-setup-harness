# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter alice@acme.test and the demo password, submit; a wrong password shows an error instead.
What proves it: The person lands signed in and can open the dashboard; a wrong password stays on the login page with an error.
Signed in: yes
How the sandbox tests it: Seed creates alice@acme.test; the minted session cookie is accepted and a signed-in page renders. The wrong-password path is clicked on /login.
Proved by the check: Sign-in

## See what is outstanding on the dashboard

How a person gets there: Signed in, open /dashboard.
What proves it: The page shows the outstanding amount and the number of overdue invoices.
Signed in: yes
How the sandbox tests it: Open /dashboard with the minted session and read the Outstanding figure and overdue count from seeded invoices.
Proved by the check: Sign-in

## Browse invoices and export them as CSV

How a person gets there: Signed in, open /invoices and click Export N invoices as CSV.
What proves it: The list shows every invoice, and the downloaded CSV holds only sent and paid invoices.
Signed in: yes
How the sandbox tests it: Open /invoices, see seeded INV-1001..1006, click the export link and inspect the CSV.
Proved by the check: Postgres

## Send a draft invoice to the customer

How a person gets there: Signed in, open a draft invoice at /invoices/<id> and click send.
What proves it: The invoice shows as sent and an email entry is recorded (printed to the server log when the log transport is on).
Signed in: yes
How the sandbox tests it: Open the seeded draft INV-1004, click send; the log transport prints the email and the invoice shows sent.
Proved by the check: Postgres

## Pay a sent invoice by card

How a person gets there: Signed in, open a sent invoice and click pay; the person goes to Stripe Checkout, and Stripe then calls the webhook.
What proves it: The browser reaches a Stripe Checkout page, and after the webhook the invoice shows as paid.
Signed in: yes
How the sandbox tests it: Open sent INV-1001 and click pay; Checkout is created with the Stripe test key and the browser lands on Stripe. The webhook is posted locally signed with the sandbox secret.
Proved by the check: Stripe

## Check the billing connection

How a person gets there: Signed in, open /settings/billing.
What proves it: The page shows whether Stripe is connected, based on the publishable key built into the page.
Signed in: yes
How the sandbox tests it: Open /settings/billing; it must say Stripe is connected in test mode.
Proved by the check: Stripe
