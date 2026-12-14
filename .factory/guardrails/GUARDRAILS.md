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

### Every database query on org data names the organisation

A SQL statement against invoices, customers, payments or the email log in lib/ and app/ must filter by org_id, unless it is on the short reviewed list in eslint.config.mjs (the payment webhook's recordPayment and the health check).

Why: A query without org_id leaks or changes another organisation's data, and a wrong id is enough to do it.
Where: lib/**/*.ts, app/**/*.{ts,tsx}

Breaks the rule:
```
await query("UPDATE invoices SET status = 'sent' WHERE id = $1", [id]);
```

Keeps the rule:
```
await query("UPDATE invoices SET status = 'sent' WHERE org_id = $1 AND id = $2", [orgId, id]);
```

### Server actions and routes check the session first

Every exported function in a 'use server' file, and every route handler except health, sign-in and the Stripe webhook, must call requireUser or getServerSession as its first statement, and take the org from the session, never from form data.

Why: A new action that skips the check lets anyone act on invoices, and a hidden org field can be forged.
Where: app/**/actions.ts, app/**/route.ts

Breaks the rule:
```
"use server";
export async function sendInvoice(form: FormData): Promise<void> {
  const id = Number(form.get("id"));
  await markSent(1, id);
}
```

Keeps the rule:
```
"use server";
export async function sendInvoice(form: FormData): Promise<void> {
  const user = await requireUser();
  await markSent(user.orgId, Number(form.get("id")));
}
```

### Money is only whole cents

No parseFloat, toFixed, or multiplication or division by 100 outside lib/money.ts. Database money columns stay integer (reviewers check migrations).

Why: Float dollars give off-by-a-cent totals on invoices and Stripe charges; lib/money.ts is the one place that converts.
Where: lib/**/*.ts, app/**/*.{ts,tsx}, components/**/*.tsx

Breaks the rule:
```
const label = (inv.amountCents / 100).toFixed(2);
```

Keeps the rule:
```
const label = plainAmount(inv.amountCents);
```

### Only lib/ talks to Stripe and Resend or reads their secrets

Outside lib/, no file in app/ or components/ may import stripe or resend or read STRIPE_SECRET_KEY, RESEND_API_KEY or DATABASE_URL. Go through lib/.

Why: Keeping vendor calls and secrets in lib/ keeps the keys and the test-mode check in one place; the older written rule covered only .tsx pages.
Where: app/**/*.{ts,tsx}, components/**/*.{ts,tsx}

Breaks the rule:
```
import Stripe from "stripe";
const key = process.env.STRIPE_SECRET_KEY;
```

Keeps the rule:
```
import { createCheckout } from "@/lib/stripe";
```

### Folders under app/ do not import each other

Code in one folder under app/ must not import from another folder under app/. Shared code lives in lib/ or components/.

Why: The feature map says features never import each other; tangled features make a change in one break another.
Where: app/**/*.{ts,tsx}

Breaks the rule:
```
// in app/settings/billing/page.tsx
import { sendInvoice } from "../../invoices/actions";
```

Keeps the rule:
```
// in app/settings/billing/page.tsx
import { plainAmount } from "@/lib/money";
```

### Browser code reads only NEXT_PUBLIC_ environment variables

A file marked 'use client' may only read process.env variables whose names start with NEXT_PUBLIC_. Real .env files stay uncommitted (.gitignore already lists them; settings go in .env.example).

Why: A client component that reads a server secret puts it into the page every visitor receives.
Where: app/**/*.tsx, components/**/*.{ts,tsx}

Breaks the rule:
```
"use client";
export function Key() { return <span>{process.env.STRIPE_SECRET_KEY}</span>; }
```

Keeps the rule:
```
"use client";
export function Key() { return <span>{process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}</span>; }
```

### Database changes are new numbered files that keep org_id

A file in db/migrations is named like 003_add_thing.sql, is never edited once recorded in .factory/guardrails/migrations.lock.json, and every table it creates except orgs has an org_id column. Changes are made by adding a new, higher-numbered file.

Why: Migrations run in order; editing an applied one makes real databases differ from fresh ones, and a table without org_id cannot be separated per organisation.
Where: db/migrations/*.sql

Breaks the rule:
```
CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  body TEXT NOT NULL
);
```

Keeps the rule:
```
CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  org_id INTEGER NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  body TEXT NOT NULL
);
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

### Only the signed-in org sees its own invoices

Signed in as a person from one organisation, the invoice list, an invoice page, the CSV export, send and pay never return or change an invoice that belongs to another organisation.

Why: One missed org condition would show one customer's money data to another.
Where: invoice list, invoice page, invoice CSV export

Do:
- Sign in as a user of one organisation and note an invoice id that belongs to a different organisation.
- Open the invoice list and the CSV export.
- Open the other organisation's invoice page by its id.
- Submit send and pay for the other organisation's invoice id.

Must be true:
- The list and the CSV contain only invoices of the signed-in organisation.
- The other organisation's invoice page shows not found, with none of its numbers or customer details.
- Send and pay for that invoice fail, and its status and email log are unchanged.

### A payment notice only marks the right invoice paid for the right amount

A Stripe payment notice with a valid signature marks an invoice paid only if the invoice is sent and the paid amount and currency equal the invoice's. A bad or missing signature changes nothing. Repeating the same notice changes nothing more.

Why: Marking an invoice paid on a short or wrong payment closes money the customer still owes.
Where: Stripe payment webhook

Do:
- Send a checkout.session.completed notice for a sent invoice with a valid signature and the exact amount and currency.
- Send the same notice again.
- Send a validly signed notice with a smaller amount, or a different currency, for another sent invoice.
- Send a validly signed notice for a draft invoice.
- Send a notice with a bad signature and one with no signature.

Must be true:
- The first invoice becomes paid, once.
- Repeating the notice changes nothing and still answers 200.
- The short-amount, wrong-currency and draft invoices keep their status and get no payment row.
- The bad and missing signatures are refused with status 400 and change nothing.

### Sending an invoice works once and only from draft

Sending a draft invoice marks it sent and writes one email log row; sending it again, or one that is paid, fails without sending another email. Paying only starts for a sent invoice.

Why: Without a status check a draft or paid invoice can be sent to checkout and charged twice.
Where: invoice page, send invoice, pay invoice

Do:
- Open a draft invoice and press Send invoice.
- Try to send the same invoice again.
- Try to send a paid invoice, and to start payment on a draft and on a paid invoice.

Must be true:
- The first send makes the invoice sent and adds exactly one email log row.
- The second send and the send of a paid invoice fail and add no email log row.
- Pay on a draft or paid invoice fails and does not redirect to Stripe checkout; pay on a sent invoice does.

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

## Waiting for a person to accept

- The invoice CSV export cannot run spreadsheet formulas: In the invoice CSV export, a customer name starting with =, +, - or @ is written so a spreadsheet shows it as text, not as a formula.
- A wrong password or signed-out visit is refused: Signing in with a wrong password or an unknown email fails, and the invoice list, invoice pages, export and settings send a signed-out visitor to the sign-in page.
