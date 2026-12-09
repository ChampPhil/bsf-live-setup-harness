## Start here

Three files change. The home page is the screen at `/`. Its code is `app/page.tsx`. A new unit test, `app/page.test.ts`, checks that page. The test runner's settings file, `vitest.config.ts`, gets one new line so the runner can read the page.

A visitor opens `/`. Next.js runs the `Home` function in `app/page.tsx` and sends back the HTML. The test does the same thing without a browser. It calls `Home()` and turns the result into an HTML string.

No one opened the running app. The app build fails on an old lint error in `app/dashboard/page.tsx`. That is an unused Stripe import. Only the unit test saw the new text.

## app/page.tsx

This file is the home page. It returns a section with a heading, a tagline paragraph and a Sign in link.

Before, the first paragraph held a long sentence. It began "Send invoices, take card payments through Stripe". It ended "see what is still owed at a glance." Now it reads "Get paid faster, with less chasing." The request asked for that copy.

The heading is still `{appName()}: invoices that get paid`. The function `appName()` comes from `lib/brand.ts`. It gives "Ledgerly" unless `NEXT_PUBLIC_APP_NAME` is set. The link `<a href="/login">Sign in</a>` is untouched. The page imports nothing from Stripe.

## vitest.config.ts

This file holds the settings for vitest, the test runner. It now has `esbuild: { jsx: "automatic" }`.

`tsconfig.json` sets `jsx` to `preserve`, because Next.js compiles JSX itself. Vitest does not use Next.js. It compiles files with esbuild. The page has no `import React`. Without this line, the test would fail with "React is not defined".

The setting affects only how tests compile. The Next.js build does not read it.

## app/page.test.ts

This is a new test. It is a plain `.ts` file because the config only includes `**/*.test.ts`, so it holds no JSX.

It calls `Home()` and passes the result to `renderToStaticMarkup` from `react-dom/server`. That package is already a dependency. Two cases run:

- The HTML contains `<p>Get paid faster, with less chasing.</p>`. It does not contain "see what is still owed at a glance".
- The HTML matches `<h1>Ledgerly`. It contains `<a href="/login">Sign in</a>`.

The test also covers the changed line. The repository's coverage rule asks for at least 80% on changed files.

## How the three files fit together

The page is the thing being changed. The test is the proof of the change. The config is the bridge that lets the proof read the page.

Think of one run of `npx vitest run`. Vitest finds `app/page.test.ts` because its name ends in `.test.ts`. The test imports `./page`. That import pulls in `app/page.tsx`. The page file contains JSX, which is the HTML-like syntax React uses. Vitest hands the file to esbuild, a fast compiler. The new `jsx: "automatic"` setting tells esbuild how to turn that syntax into plain function calls. Then `Home()` runs, and the test inspects the output.

The test builds its HTML once, in the body of `describe`, and both cases read the same string. That is fine here because the page takes no input and reads no database. It does call `appName()`, which reads an environment variable. If `NEXT_PUBLIC_APP_NAME` were set in the test environment, the heading check would fail, because it expects "Ledgerly".

## Across the files

Order of events: the page text changes, and the config lets the test compile the page. The test then checks the text. No data, settings or environment variables are added. No `console.log` is used, which the repository forbids.

## Guardrails touched

The repository keeps a list of rules every change must respect. Four matter here.

The first forbids `console.log` in `.ts` and `.tsx` files. Neither the page nor the test calls it.

The second says pages must never talk to Stripe directly. The page imports nothing from Stripe. The old tagline only named Stripe in its words, and the new one does not.

The third says the home page must show the app name in its heading and a Sign in link that opens the sign-in page. The heading and link code are unchanged. The test confirms they are still in the HTML. Only a run in the real app can confirm the link opens the sign-in page, and that did not happen.

The fourth covers invoice numbers and the health check. Nothing in this change touches `lib/invoices.ts` or the health endpoint, so those proofs do not need to change.

## What was not tested

The builder ran `npx vitest run`. Eight files passed and one integration file was skipped. That includes the new test.

No one loaded `/` in a running app. No one clicked Sign in to see `/login` open. The home-page check that works by using the app was therefore not done. The render test shows the link exists, not that the sign-in page loads. No verifier report was available, so none of this has an independent check.
