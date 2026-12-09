# Fundamentals — Ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Database access | `query()` in `lib/db.ts` over a lazily created pg pool; SQL lives in `lib/invoice-repo.ts` | `lib/db.ts` |
| Sessions | next-auth JWT strategy; the token carries `userId` and `orgId` | `lib/auth.ts` |
| Outside clients | Created on first use so builds need no keys | `lib/stripe.ts`, `lib/db.ts` |
| Email | `EMAIL_TRANSPORT=log` prints instead of sending | `lib/email.ts` |

## Product intent

Simple invoicing: draft, send, get paid by card.

## Taste

Small pure functions in `lib/` with a sibling `.test.ts`.

## Deliberate exceptions

| Place | Why it stays |
| --- | --- |
| `scripts/*.mjs` are plain JavaScript | They run with node before any build |
