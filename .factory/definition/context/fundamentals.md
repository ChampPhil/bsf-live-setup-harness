# Fundamentals — ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Sessions | next-auth JWT strategy; `userId` and `orgId` ride in the token and `requireUser()` redirects to `/login` | `lib/auth.ts` |
| Clients for vendors | created lazily on first use so builds and unrelated pages need no key | `lib/db.ts`, `lib/stripe.ts` |
| Passwords | scrypt hashes stored as `scrypt$salt$hash` | `scripts/seed.mjs`, `lib/password.ts` |
| Tests | unit tests next to the module; DB tests are `*.int.test.ts` and skip without `DATABASE_URL` | `lib/` |

## Product intent

Small studios send invoices and get paid by card; the dashboard answers "what is outstanding".

## Taste

Not found in the code beyond the above.

## Deliberate exceptions

| Place | Why it stays |
| --- | --- |
| `lib/invoice-repo.int.test.ts` skipping without a DB | lets `npm test` work with no database |
