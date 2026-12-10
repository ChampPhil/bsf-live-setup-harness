## Start here
A visitor requests `/`. The page component in `app/page.tsx` calls `appName()` and `footerText()` from `lib/brand.ts` and renders a footer. Tests live in `lib/brand.test.ts` and `app/page.test.ts`.

## lib/brand.ts
Holds brand helpers. It had `appName()`, which returns `NEXT_PUBLIC_APP_NAME` or "Ledgerly". It now also has `footerText(name, now)`, a pure function that returns the name, a space and `now.getFullYear()`. It is pure so tests can pass any date.

## app/page.tsx
The home page, a server component. It now exports `dynamic = "force-dynamic"`, so Next.js renders it per request and the year is not frozen at build. It adds a `<footer>` after the Sign in paragraph showing `footerText(appName(), new Date())`.

## lib/brand.test.ts
Checks `footerText("Ledgerly", 2026 date)` is "Ledgerly 2026" and `footerText("Acme", 2031 date)` is "Acme 2031".

## app/page.test.ts
Calls the page component directly, finds the single footer in the returned element tree, and checks its text is the app name plus the current year. It also checks the `dynamic` export. It sets `globalThis.React` first because vitest here compiles JSX with the classic transform.

## How the pieces fit together
The data flows in one direction. The request reaches the home page. The page reads the environment through `appName()`. It reads the server clock through `new Date()`. It hands both values to `footerText()`. That function returns a string, and React turns the string into the text inside the `<footer>` element. Nothing is stored and nothing is fetched from the database.

The year comes from `getFullYear()`, which uses the server's local time zone. Near midnight on 31 December the year may differ by a few hours from UTC. That matches the acceptance check, which asks for the year of the server clock.

## Error and edge cases
There are no error states. `footerText()` cannot fail for a valid `Date`. If `NEXT_PUBLIC_APP_NAME` is set to an empty string, `appName()` falls back to "Ledgerly", so the footer never starts with a stray space. If the setting names a different app, the footer follows it, and the same setting already drives the heading and the layout header.

## Rendering mode and why it matters
Next.js prerenders a page with no dynamic input once, at build time, and serves that frozen copy forever. A year computed in such a page would show the build year for the life of the deployment. The `force-dynamic` export, already used by `app/dashboard/page.tsx`, turns that prerendering off for `/`. The build output should list `/` with the dynamic marker. The new test checks the export exists, so a later cleanup cannot silently remove it.

## Layout and other pages
`app/layout.tsx` was not changed. The footer sits inside the home page's own `<section>`, so `/login`, `/dashboard`, `/invoices` and `/settings/billing` are untouched.

## What was not tested
The build output marking `/` as dynamic was not rerun by hand here. The footer was viewed in a browser on the running app, and the page test confirms the export exists. Other pages were not opened, though no file they use changed. The year rollover at midnight on New Year was only covered through the pure helper, not through a live page.
