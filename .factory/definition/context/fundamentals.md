# Fundamentals — ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| DB and Stripe clients | created lazily on first use so builds need no env | lib/db.ts, lib/stripe.ts |
| Session | next-auth JWT; `requireUser()` redirects to /login and yields orgId | lib/auth.ts |
| Testability | external calls take an injectable `fetcher` | lib/email.ts |
| Integration tests | `*.int.test.ts` run only with DATABASE_URL | lib/invoice-repo.int.test.ts |

## Product intent

Small-studio invoicing: send invoices, get paid by card, export for bookkeeping.

## Taste

None found beyond what AGENTS.md states.

## Deliberate exceptions

| Place | Why |
| --- | --- |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` read in a client component | baked at build time on purpose; billing page reports the mode |
