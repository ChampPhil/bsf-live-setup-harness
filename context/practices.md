# Practices

- CI (`.github/workflows/ci.yml`) on push to main and PRs: Postgres 16 service, `npm ci`, `npm run typecheck`, `npm run lint`, `npm run db:reset`, `npm test`, `npm run build`, then a smoke test of `next start` (health, landing, login via credentials, dashboard, CSV export, billing page, export returns 401 when signed out).
- Node 22 (engines >=20). Vitest for tests, ESLint, TypeScript.
- Issue templates: bug, feature, harden, tidy. Dependabot is configured.
- Many `factory-*` workflows automate triage, building, review and merging (not read in detail).
