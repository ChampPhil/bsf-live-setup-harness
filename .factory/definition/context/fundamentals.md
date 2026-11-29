# Fundamentals — ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Pages | Server components with `export const dynamic = "force-dynamic"`, calling `requireUser()` first | app/dashboard/page.tsx |
| Mutations | `"use server"` actions that redirect afterwards (`?sent=1`) | app/invoices/actions.ts |
| External clients | Created lazily on first use so builds and unrelated pages need no key | lib/db.ts, lib/stripe.ts |
| Testability | Network dependencies injected as a parameter (`fetcher`) | lib/email.ts |
| Tests | Colocated `*.test.ts`; DB tests are `*.int.test.ts` gated on `DATABASE_URL` | lib/ |
| Sessions | next-auth JWT strategy carrying `userId` and `orgId` | lib/auth.ts |

## Product intent

Small studios send invoices and get paid by card. Statuses are draft, sent, paid, void; only sent and paid invoices are exported.

## Taste

Plain inline-styled markup; no UI library. Functions carry a short doc comment listing parameters.

## Deliberate exceptions

| Place | Why it stays |
| --- | --- |
| `EMAIL_TRANSPORT` defaults to `resend` in code but `.env.example` sets `log` | local dev prints rather than sends |
| `next-auth` pinned to v4 | the code uses `getServerSession` and `next-auth/jwt` APIs of v4 |
