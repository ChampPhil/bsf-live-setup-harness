# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## Sign in with email and password

How a person gets there: Open /login, enter email and password, submit; the app redirects to /dashboard.
What proves it: The dashboard shows a 'Welcome back' greeting for the signed-in user; wrong credentials show 'That email and password do not match an account.'
Signed in: yes
How the sandbox tests it: Mint a session for the seeded demo user and load /dashboard; it renders instead of redirecting to /login.
Proved by the check: Sign-in

## Review the dashboard totals

How a person gets there: Signed in, land on /dashboard.
What proves it: Outstanding amount, overdue count and draft count are shown for the user's organisation.
Signed in: yes
How the sandbox tests it: Signed in, open /dashboard and read the totals from seeded invoices.
Proved by the check: Sign-in

## Browse and open invoices

How a person gets there: From the dashboard follow 'See all invoices' to /invoices, then open one invoice at /invoices/<id>.
What proves it: The list shows the org's invoices and the detail page shows that invoice's number and status.
Signed in: yes
How the sandbox tests it: Signed in, open /invoices and see seeded INV-1001, then open one.
Proved by the check: Postgres

## Send a draft invoice to a customer

How a person gets there: On a draft invoice's page, press the send button.
What proves it: The page reloads at /invoices/<id>?sent=1, the invoice is no longer a draft, and an email is logged for the customer.
Signed in: yes
How the sandbox tests it: Open a seeded draft invoice and press send; the email is logged and the page lands on ?sent=1.
Proved by the check: Postgres

## Pay an invoice through Stripe Checkout

How a person gets there: On an invoice page, press the pay button; the app redirects to a Stripe checkout.
What proves it: The browser is redirected to a checkout URL created for that invoice.
Signed in: yes
How the sandbox tests it: Open a sent invoice and press pay; Stripe test-mode creates a checkout URL.
Proved by the check: Stripe

## Export invoices as a file

How a person gets there: Signed in, request /invoices/export from the invoices page.
What proves it: A downloadable export containing the org's invoices is returned.
Signed in: yes
How the sandbox tests it: Signed in, request /invoices/export and read the CSV of sent and paid invoices.
Proved by the check: Postgres

## View billing settings

How a person gets there: Signed in, open /settings/billing.
What proves it: The Billing page shows 'Signed in as <email>' and the Stripe publishable key component.
Signed in: yes
How the sandbox tests it: Signed in, open /settings/billing and see the Stripe connected mode.
Proved by the check: Stripe

## Sign out

How a person gets there: Press the sign-out button on the dashboard.
What proves it: The session ends and protected pages redirect to /login.
Signed in: yes
How the sandbox tests it: Press sign out, then confirm /dashboard redirects to /login.
Proved by the check: Sign-in

## See the public landing page

How a person gets there: Open / without signing in.
What proves it: The home page renders without a redirect to login.
Signed in: no
How the sandbox tests it: Open / without a session and see it render.
Proved by the check: Postgres
