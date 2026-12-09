## Start here

A visitor requests `/`. Next.js runs the home page component in `app/page.tsx`. It sends back HTML. The wording change lives there.

A new test, `app/page.test.ts`, calls that same component and checks the HTML it produces. The test tool is Vitest. It is configured in `vitest.config.ts`. A separate cleanup touches `app/dashboard/page.tsx`, the signed-in dashboard.

Which file to open for what:

- To see the new words, open `app/page.tsx`.
- To see how the words are guarded, open `app/page.test.ts`.
- To see why the test can load a `.tsx` file, open `vitest.config.ts`.
- To see the unrelated cleanup, open `app/dashboard/page.tsx`.

The run ends in two places. For a visitor, it ends in the browser, which shows the page. For a developer, it ends in the test report, which shows pass or fail.

## app/page.tsx

This file is the home page. It exports a function, `Home`, that returns a `section`. The section holds an `h1`, a paragraph and a second paragraph with the Sign in link.

Before, the first paragraph held a long sentence. It named Stripe and said invoices could be sent and card payments taken. It also said the visitor could see what was still owed at a glance.

Now that paragraph says "Get paid faster, with less chasing." Only the text inside the `p` tag changed. The tag, its position and the markup around it are the same.

The `h1` still reads `{appName()}: invoices that get paid`. The function `appName()` lives in `lib/brand.ts`. It returns the setting `NEXT_PUBLIC_APP_NAME`, or "Ledgerly" when that setting is empty. So the heading still starts with "Ledgerly". The Sign in link still points at `/login`.

Why change it: the owner asked for new wording. The request said to change the line under the Ledgerly heading to this exact sentence. No other file shows this tagline. The README and the page description in the site layout use different wording. The request did not cover them, so they were left alone.

## vitest.config.ts

This file configures Vitest, the tool that runs the tests. Vitest runs in a Node environment. It only picks up files that match `**/*.test.ts`. It also holds the coverage settings and a path alias, `@`, which points at the project root.

The change adds one line: `esbuild: { jsx: "automatic" }`. JSX is the tag-like syntax that page files use, such as `<h1>`. A tool must turn it into plain function calls before it can run. esbuild is the compiler Vitest uses for that step.

Why it was needed: `tsconfig.json` sets JSX to "preserve". Next.js wants that, because Next compiles JSX itself. But "preserve" leaves the tags in place. The new test imports `app/page.tsx`. Without this line, the import could fail on the first tag.

With "automatic", esbuild compiles the tags and adds the React import by itself. That is why the page file needs no `import React`. Nothing else in the config changed. The include pattern, the environment and the coverage list are as before.

One effect to know: this setting applies to every test run, not just the new test. Existing tests are plain `.ts` files without JSX, so it should not change them. The verifier reports that none was removed or skipped.

## app/page.test.ts

This is a new test file. It checks the home page.

It is a `.ts` file, not `.tsx`, because Vitest only includes `**/*.test.ts`. So the file contains no JSX. It imports `renderToStaticMarkup` from `react-dom/server`, which turns a component into an HTML string. It imports `Home` from `./page`.

At the top of the `describe("Home")` block, it runs `renderToStaticMarkup(Home())` once. The string is stored in `html`. `Home()` is called directly, like a plain function. This works because `Home` takes no arguments and uses no hooks.

There are two tests:

- "shows the new tagline" expects `html` to contain `<p>Get paid faster, with less chasing.</p>`. It also expects `html` not to contain "see what is still owed at a glance", a piece of the old line. This proves the new words are present and the old ones are gone.
- "keeps the heading and sign in link" expects `html` to match `/<h1>Ledgerly/`. It also expects the exact link `<a href="/login">Sign in</a>`. This guards the two things the home-page rule cares about: the app name in the heading, and a link to sign in.

Why add it: the project has a gate that wants at least 80% coverage of changed lines. No test covered `app/page.tsx` before, so the changed line would have been uncovered. The file uses no `console.log`, which the repo forbids.

A limit: the test assumes `NEXT_PUBLIC_APP_NAME` is not set to something else. If it were, the `h1` would not start with "Ledgerly". The test would then fail.

## app/dashboard/page.tsx

This is the dashboard page for a signed-in user. It loads invoices, works out what is overdue and outstanding, and shows the totals.

The change deletes one line: `import Stripe from "stripe";`. Nothing on the page used it. An unused import fails the lint rule for unused variables. The lint step runs as part of `next build`, so the build failed, and the tests gate with it. The builder removed the line to get the build green.

This was not in the plan. The planned files were the home page, the test and the config. The line is safe to remove because it was never called. The page's other imports, its `requireUser` check and its exported `dynamic = "force-dynamic"` are the same.

It also fits an owner rule: a page under `app/` must never import Stripe. Payment calls go through `lib/stripe.ts`. So the deleted line was breaking that rule as well as the build.

## Across files

The order of events for a visitor is simple. They request `/`. Next.js calls `Home`. `Home` calls `appName()` and returns the markup. The browser shows the new line.

For a developer, `npm test` starts Vitest. Vitest reads `vitest.config.ts` and finds `app/page.test.ts`. esbuild compiles `app/page.tsx` on import. The test renders it and checks the HTML.

No data is added, changed or removed. There is no new setting and no new environment variable. There are no error or empty states, because the page is static text. Money, `org_id` scoping and Stripe or Resend calls are not touched.

## What was not tested

The verifier opened `/` in the running app and saw the new line under the heading, with the Sign in link below. It searched the page HTML and found no match for "still owed". It then clicked Sign in and landed on a rendered `/login` page. These cover the first three acceptance checks.

For the fourth check, the verifier reports `npm test`: 18 passed and 2 skipped. The skipped ones are an integration test that already existed and was not touched. I did not see the test output myself, so this rests on the verifier's report.

Not exercised: the health-check rule was not run, and neither was the invoice-number proof. The change touches neither area. The dashboard page was not opened in the running app. Its import removal is covered only by the build and the test run. The README and layout description were left as they were, so they still use older wording.
