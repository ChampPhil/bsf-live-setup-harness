# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter email and password, submit; the app redirects to /dashboard.
What proves it: The dashboard page renders for the signed-in user; a wrong password shows the 'do not match an account' error.
Signed in: yes
How the sandbox tests it: Open /login, submit alice@acme.test / ledgerly-demo-pass, expect /dashboard; wrong password shows the error
Proved by the check: Sign-in session

## Browse invoices and open one

How a person gets there: While signed in, open /invoices from the dashboard and click an invoice to reach /invoices/<id>.
What proves it: The list shows the organization's invoices and the detail page shows the invoice number, customer and amount in dollars formatted from cents.
Signed in: yes
How the sandbox tests it: Signed in, open /invoices and click INV-1001 to reach its detail page
Proved by the check: Postgres

## Send a draft invoice to a customer

How a person gets there: On a draft invoice's page, press the send button.
What proves it: The page reloads at /invoices/<id>?sent=1 with the invoice marked sent, and an email record is logged.
Signed in: yes
How the sandbox tests it: Open draft INV-1004, press send, expect ?sent=1 and a log email line
Proved by the check: Postgres

## Pay an invoice through Stripe Checkout

How a person gets there: On an invoice page, press the pay button, which redirects to a Stripe Checkout session.
What proves it: The redirect goes to a Stripe checkout URL for that invoice.
Signed in: yes
How the sandbox tests it: Open sent INV-1001, press pay, expect redirect to checkout.stripe.com
Proved by the check: Stripe

## Export invoices

How a person gets there: While signed in, request /invoices/export from the invoices page.
What proves it: A downloadable file with the org's invoices is returned.
Signed in: yes
How the sandbox tests it: Request /invoices/export signed in and read the CSV
Proved by the check: Postgres

## View billing settings

How a person gets there: While signed in, open /settings/billing.
What proves it: The Billing heading shows the signed-in email and the Stripe publishable key component.
Signed in: yes
How the sandbox tests it: Open /settings/billing signed in and read the Billing heading
Proved by the check: Stripe

## Sign out

How a person gets there: Press the sign-out button while signed in.
What proves it: The session ends and protected pages send the person back to /login.
Signed in: yes
How the sandbox tests it: Press sign out, then open /dashboard and expect /login
Proved by the check: Sign-in session

## See the public landing page

How a person gets there: Open the site root / without signing in.
What proves it: The landing page renders with a way to reach sign-in.
Signed in: no
How the sandbox tests it: Open / without a session and see the sign-in link
Proved by the check: App server
