# Fundamentals — ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Lazy clients | `db()` and `stripe()` create the pool/client on first use so builds and unused pages need no credentials | `lib/db.ts`, `lib/stripe.ts` |
| Injectable I/O | functions take a `fetcher` argument so tests avoid the network | `lib/email.ts` |
| Auth | JWT sessions carrying `userId` and `orgId`; pages call `requireUser()` | `lib/auth.ts` |
| Tests | colocated `*.test.ts`; `*.int.test.ts` needs a real database | `vitest.config.ts` |
| Migrations | numbered plain SQL applied in filename order | `scripts/migrate.mjs` |

## Product intent

Small-studio invoicing: send an invoice, get paid by card, see what is outstanding.

## Taste

Doc comments on lib functions describe each parameter in prose.

## Deliberate exceptions

| Place | Why it stays |
| --- | --- |
| `console.warn` in `lib/email.ts` | the log transport deliberately prints the email |
