# What this repository's code must keep

This file is written by the software factory from its list of guardrails. Do not edit it by hand.
Each guardrail is a rule the code must keep. The factory checks them for you.

## Checked automatically on every change

### No console.log in app code

Code must not call console.log. Use console.warn or console.error for real problems.

Why: Stray console.log lines leak data into server logs and hide real problems.
Where: **/*.{ts,tsx}

Breaks the rule:
```
console.log("charge", amount);
```

Keeps the rule:
```
console.error("charge failed", amount);
```

## Proven by a checker on every change that touches the code it covers

### An invoice number is never given out twice

However many people create invoices at the same time, no more numbers are handed out than the limit allows, and none is handed out twice.

Why: A repeated invoice number is a legal and accounting problem for the customer.
Where: lib/invoices.ts
Proven for: lib/invoices.ts. If you change that code, change the proof in the same pull request: .factory/guardrails/formal/claim-limit

## Checked by using the app, every time the part of the app it covers changes

### The home page shows the app name and a working sign-in link

The home page must always show the app name in its heading and a sign-in link that leads to the sign-in page.

Why: A visitor who lands on the home page must see what the app is and be able to get in.
Where: home page

Do:
- Open the home page of the running app.
- Click the sign-in link.

Must be true:
- The page heading starts with the app name Ledgerly.
- The sign-in link opens the sign-in page, not an error or a blank page.

### The health check says ok when the database is up

When the database answers, the health endpoint replies 200 with ok set to true.

Why: The host and the person watching use this endpoint to know the app is alive.
Where: health endpoint

Do:
- Start the app with its database running.
- Request /api/health.

Must be true:
- The reply status is 200.
- The reply body has ok equal to true and db equal to "up".

## Rules the code must live by (checked by reading it)

### Pages never talk to Stripe directly

A page component under app/ must not import or call Stripe. Payments go through the helper in lib/stripe.ts.

Why: Keeping payment calls in one helper keeps the secret key and the test-mode check in one place.
Where: app/**/*.tsx

Breaks the rule:
```
import Stripe from "stripe";
export default async function Page() { const s = new Stripe(process.env.STRIPE_SECRET_KEY!); return null; }
```

Keeps the rule:
```
import { createCheckout } from "@/lib/stripe";
export default async function Page() { await createCheckout(); return null; }
```
