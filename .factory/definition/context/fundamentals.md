# Fundamentals — ledgerly

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Lazy clients | `db()` and `stripe()` build their client on first call and throw if the env var is missing, so builds need no database or key | `lib/db.ts`, `lib/stripe.ts` |
| Auth | next-auth Credentials with a JWT session carrying `userId` and `orgId`; pages call `requireUser()` | `lib/auth.ts` |
| Optional integrations | feature switched by an env var (`EMAIL_TRANSPORT=log`, `SENTRY_DSN` empty) rather than code branches per environment | `lib/email.ts`, `lib/telemetry.ts` |
| Test injection | network calls take an injectable `fetcher` parameter | `lib/email.ts` |
| DB tests | `*.int.test.ts` use `describe.skipIf(!DATABASE_URL)` and expect a seeded DB | `lib/invoice-repo.int.test.ts` |

## Product intent

Small invoicing tool; the demo flows in the README are the product surface.

## Taste

Nothing found written down beyond AGENTS.md.

## Deliberate exceptions

| Place | Why it stays |
| --- | --- |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` read in a client component | baked at build time on purpose; changing it needs a rebuild |
