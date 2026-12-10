# [Feature] Show the current year in the home page footer

## plan

Home page gets a <footer> after the sign-in paragraph reading appName() + space + current 4-digit year (e.g. "Ledgerly 2026"), via a new pure footerText(name, now) in lib/brand.ts with a lib/brand.test.ts. app/page.tsx adds export const dynamic = "force-dynamic" so the year is computed per request. Nothing else changes; no other page or layout is touched.

## files

- app/page.tsx
- lib/brand.ts
- lib/brand.test.ts

## feature folders

- app
- lib

## acceptance checks

- Open http://localhost:3000/ : below the 'Sign in' link there is a footer element whose text is exactly 'Ledgerly' followed by a space and the current four-digit year of the server clock (e.g. 'Ledgerly 2026'), with no other text.
- On the same page the heading still starts with 'Ledgerly', the tagline paragraph is unchanged, and clicking 'Sign in' opens /login showing the sign-in form, not an error or blank page.
- Run `npm run build` and confirm the build output lists the '/' route as dynamic (ƒ), not static (○), so the year is computed when the page is requested.
- Open /login, and signed in open /dashboard, /invoices and /settings/billing: none of them shows a footer with the app name and year, and each looks as it did before.
- Run `npm test`: lib/brand.test.ts passes, including footerText('Ledgerly', new Date(2026, 5, 1)) === 'Ledgerly 2026' and footerText('Acme', new Date(2031, 0, 1)) === 'Acme 2031', and all existing tests still pass.

## ui change

true

## tests added

- lib/brand.test.ts: footerText(name, now) returns `${name} ${now.getFullYear()}` exactly — 'Ledgerly 2026' for a 2026 date, 'Acme 2031' for a 2031 date (renamed app and year rollover), no extra characters.

## research

- `{"claim":"Home page is a plain server component with heading `{appName()}: invoices that get paid`, a tagline paragraph and a paragraph holding <a href=\"/login\">Sign in</a>; it has no `dynamic` export, so it is prerendered statically at build and a year computed in it would freeze at build time.","source":"app/page.tsx"}`
- `{"claim":"appName() in lib/brand.ts returns NEXT_PUBLIC_APP_NAME or 'Ledgerly'; it is what the home heading and layout use, so the footer must call the same function to keep promise 3.","source":"lib/brand.ts"}`
- `{"claim":"Other pages opt into request-time rendering with `export const dynamic = \"force-dynamic\";` at module top level.","source":"app/dashboard/page.tsx:7"}`
- `{"claim":"The shared layout renders header and <main> for every page; it must not change, because a site-wide footer is left out and the footer must appear only on the home page.","source":"app/layout.tsx"}`
- `{"claim":"Vitest runs only **/*.test.ts in a node environment with the @ alias, so the testable unit is a pure .ts helper in lib/ with a sibling test, following lib/money.test.ts.","source":"vitest.config.ts"}`
- `{"claim":"Repo uses Next 15.5.29 and React 19.1.0; route segment config `dynamic = 'force-dynamic'` is supported in this version.","source":"package.json"}`
- `{"claim":"The home-page guardrail requires the heading to start with the app name and the sign-in link to open the sign-in page; the plan leaves both untouched. No other guardrail (console.log, org_id, money, Stripe/Resend) is touched by this change.","source":".factory/guardrails/GUARDRAILS.md:114"}`
- `{"claim":"Repo rules: no `any`, no Stripe/Resend from pages, no new env settings needed; nothing else (doc or changelog) is required for this change.","source":"AGENTS.md"}`
- `{"claim":"The sandbox sets NEXT_PUBLIC_APP_NAME=Ledgerly and runs build, next start and npm test, so the home page and build route table can be checked there.","source":".factory/sandbox/manifest.json"}`
- `{"claim":"product_work may change code and tests; app/page.tsx, lib/brand.ts and lib/brand.test.ts are not protected paths.","source":".factory/definition/policy.yaml"}`
