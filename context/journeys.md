# Journeys

## Sign in and see the dashboard
1. Open `/` and follow Sign in to `/login`.
2. Submit email and password (demo: see README). Wrong password shows an error.
3. Land on `/dashboard`.

## Export invoices
1. `/invoices`, click "Export N invoices as CSV".
2. `/invoices/export` downloads sent and paid invoices only.

## Send a draft
1. `/invoices`, open a draft at `/invoices/<id>`.
2. Submit send; invoice becomes sent, email logged, redirect to `/invoices/<id>?sent=1`.

## Pay by card
1. On a sent invoice, pay; redirect to Stripe Checkout.
2. Stripe calls `/api/webhooks/stripe`; invoice becomes paid; customer returns to `/invoices/<id>?paid=1`.

## Dispute
1. On a sent invoice, submit a reason (1-200 chars); later clear it. Both on `/invoices/<id>`.

## Billing settings
`/settings/billing` shows connected mode of Stripe.
(Only sign in, dashboard, export and billing were exercised by me; the rest read from code.)
