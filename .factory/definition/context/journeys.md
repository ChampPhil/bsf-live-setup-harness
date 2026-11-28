# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter alice@acme.test and the demo password, submit; a wrong password shows an error instead.
What proves it: The browser lands on /dashboard showing 'Welcome back' with the user's name.
Signed in: no
How the sandbox tests it: Open /login, submit alice@acme.test with the demo password, expect /dashboard.
Proved by the check: Sign-in

## See what is outstanding on the dashboard

How a person gets there: Signed in, open /dashboard.
What proves it: The Outstanding amount and Overdue invoices count are shown and match the seeded invoices.
Signed in: yes
How the sandbox tests it: Minted session opens /dashboard; amounts derive from seeded invoices.
Proved by the check: Sign-in

## Browse invoices and export them as CSV

How a person gets there: Signed in, open /invoices and click 'Export N invoices as CSV'.
What proves it: The table lists the org's invoices and the download contains only sent and paid invoices.
Signed in: yes
How the sandbox tests it: Signed in, load /invoices and check seeded INV-1001 is listed; export route reads the same rows.
Proved by the check: Postgres

## Send a draft invoice to the customer

How a person gets there: Signed in, open a draft invoice from /invoices and press the send button.
What proves it: The invoice status becomes sent and the email appears in the server log.
Signed in: yes
How the sandbox tests it: Open a seeded draft invoice, press send, read the [email] line in the server log.
Proved by the check: Postgres

## Pay a sent invoice by card

How a person gets there: Signed in, open a sent invoice at /invoices/<id> and press the pay button, which redirects to Stripe Checkout; Stripe then calls the webhook.
What proves it: The invoice becomes paid after the Stripe webhook is received.
Signed in: yes
How the sandbox tests it: Open a seeded sent invoice and press pay; Checkout session creation uses the Stripe test key. Webhook completion is not exercised.
Proved by the check: Stripe

## Check Stripe connection in billing settings

How a person gets there: Signed in, open /settings/billing.
What proves it: The page shows whether Stripe is connected, based on the publishable key in the browser bundle.
Signed in: yes
How the sandbox tests it: Signed in, load /settings/billing and expect 'connected in test mode'.
Proved by the check: Stripe

## Sign out

How a person gets there: Signed in on /dashboard, click the sign out button.
What proves it: The session ends and protected pages redirect to /login.
Signed in: yes
How the sandbox tests it: Signed in on /dashboard, click sign out, then /dashboard redirects to /login.
Proved by the check: Sign-in
