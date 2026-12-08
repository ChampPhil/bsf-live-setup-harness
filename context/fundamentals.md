# Fundamentals

From AGENTS.md (owners' rules, they win):
- Money is integer cents (`amount_cents`, `amountCents`). No float dollars.
- Never `any`; narrow `unknown`.
- Every query is scoped by `org_id`.
- Pages do not call Stripe or Resend; go through `lib/`.
- Server actions re-check the session (`requireUser()`); never trust a form field for the org.
- New env settings go in `.env.example` with a placeholder; never commit `.env`.

Seen in code:
- SQL lives only in `lib/invoice-repo.ts` (and `lib/db.ts`); functions take `orgId` first.
- Clients (db pool, Stripe) are created lazily so builds need no secrets.
- Pages that read data use `export const dynamic = "force-dynamic"` and `requireUser()`.
- Tests sit beside the code as `*.test.ts`; DB tests are `*.int.test.ts`. Import alias `@/` is the repo root.
- Functions carry doc comments describing params; failures in handlers return explicit status codes.
- Note: `findUserByEmail` (lib/invoice-repo.ts, used by lib/auth.ts) and `recordPayment` (webhook, by invoice id) have no org filter; the first is sign-in lookup, the second is signature-protected. Treat any new such query with care.
