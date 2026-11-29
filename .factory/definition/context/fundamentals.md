# Fundamentals — Ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Sessions | next-auth JWT strategy; session carries userId and orgId from the jwt callback | lib/auth.ts |
| Server access to user | `requireUser()` redirects to /login | lib/auth.ts |
| Lazy clients | db pool and Stripe client are built on first use so builds need no secrets | lib/db.ts, lib/stripe.ts |
| Injectable I/O | functions take a `fetcher` for tests | lib/email.ts |
| Tests | vitest, beside the code; DB tests skip without DATABASE_URL | lib/*.test.ts |

## Product intent

Invoices and card payments for small studios.

## Taste

Not found beyond the above.

## Deliberate exceptions

None found.
