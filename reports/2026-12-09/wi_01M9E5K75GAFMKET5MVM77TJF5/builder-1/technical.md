## Start here

Three files are involved. The first is `app/page.tsx`. It is the Next.js home page, the screen at `/`. The second is `app/page.test.ts`. It is a new unit test. It renders the page to an HTML string and checks it. The third is `vitest.config.ts`. It holds the test runner's settings. It needed one new line so the runner can read a `.tsx` page. Nothing else in the app reads or depends on the tagline text.

## app/page.tsx

The page returns a section. The section holds an `h1`, then a paragraph, then a second paragraph with the Sign in link to `/login`. The `h1` comes from `appName()`. That gives "Ledgerly" unless `NEXT_PUBLIC_APP_NAME` is set.

The only change is the text of the first paragraph. It used to say "Send invoices, take card payments through Stripe, and see what is still owed at a glance." It now says "Get paid faster, with less chasing."

The heading, the link and the structure are untouched. So the home-page guardrail still holds. That guardrail says the heading starts with Ledgerly and Sign in leads to /login. The page imports nothing from Stripe. So the rule that pages never talk to Stripe still holds too.

## vitest.config.ts

I added `esbuild: { jsx: "automatic" }`. The tsconfig sets `jsx: "preserve"` because Next.js compiles JSX on its own. Vitest does not use Next.js. It transforms files with esbuild. The page has no `import React`. Without the new setting, the test would fail with "React is not defined".

The automatic runtime makes esbuild add the JSX helper import itself. This affects only how tests compile. The Next.js build is unchanged.

## app/page.test.ts

The test is a plain `.ts` file. The config only includes `**/*.test.ts`, so it cannot hold JSX. It calls `Home()` directly. It passes the result to `renderToStaticMarkup` from `react-dom/server`. That package is already a dependency.

There are two cases. The first checks that the markup contains `<p>Get paid faster, with less chasing.</p>`. It also checks that the old "see what is still owed at a glance" text is gone. The second checks that the `h1` starts with "Ledgerly". It also checks for the exact link `<a href="/login">Sign in</a>`.

The test also covers the changed line. The 80% diff-coverage gate on `app/**` needs that. No `console.log` is used, which follows the repository rule.

## Why a test at all

The page had no test before. A copy change is easy to undo by accident. The new test pins the wording. It also keeps the diff-coverage number honest for this file.

## Results

I ran `npx vitest run`. Eight test files passed, with 18 tests. One integration file was skipped. It needs a database.

## What was not tested

The page was not opened in the running app. The sandbox app failed to build before my change. The cause is an existing lint error in `app/dashboard/page.tsx`. It is an unused `Stripe` import. It is outside this request, so I left it alone.

So no screenshot or video was taken. The browser-level checks rest on the render test alone. Those are the text under the heading and the Sign in click opening /login.
