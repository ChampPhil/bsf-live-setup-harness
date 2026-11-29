# Fundamentals — ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Lazy clients | `db()` and `stripe()` create their client on first call so builds need no credentials | lib/db.ts, lib/stripe.ts |
| Injectable I/O | functions like `sendInvoiceEmail` take `fetcher` as a parameter for tests | lib/email.ts |
| Doc comments | functions have a summary and `param: description` lines | lib/*.ts |
| Tests | colocated `*.test.ts`; DB tests are `*.int.test.ts` and skip without DATABASE_URL | lib/invoice-repo.int.test.ts |
| Session | JWT carrying userId and orgId; pages call `requireUser()` | lib/auth.ts |

## Product intent

Small-business invoicing: send invoices, get paid by card, see what is owed.

## Taste

Server components with minimal client code; only the publishable-key display is a client component because it reads a build-time variable.

## Deliberate exceptions

| Place | Why |
| --- | --- |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` read in a client component | inlined at build, so a missing build-time value shows "not connected" |
