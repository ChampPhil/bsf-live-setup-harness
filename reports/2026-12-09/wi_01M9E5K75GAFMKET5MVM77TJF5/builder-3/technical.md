## Start here

Four files matter. `app/page.tsx` is the home page. `app/page.test.ts` is a new test for it. `vitest.config.ts` is the test runner setup. `app/dashboard/page.tsx` is the signed-in dashboard, where one unused line was removed. The home page shows a heading, one line of text, and a Sign in link. Only the line of text changed.

## app/page.tsx

The paragraph under the heading used to be a long sentence about invoices and Stripe. It now says "Get paid faster, with less chasing." The heading still comes from `appName()`, so it still starts with "Ledgerly". The Sign in link still points to `/login`. The change is one line because the request named only that line.

## app/page.test.ts

This is a new test. It calls `Home()` and renders the result with `renderToStaticMarkup` from `react-dom/server`. That package is already a dependency. The test checks four things. The markup contains `<p>Get paid faster, with less chasing.</p>`. It does not contain the old wording. The heading starts with "Ledgerly". The Sign in link points to `/login`. The file is plain `.ts` with no JSX, because vitest only picks up `**/*.test.ts`. The test also gives the changed page line coverage, which the coverage gate asks for.

## vitest.config.ts

The config now sets esbuild `jsx: "automatic"`. The project's `tsconfig.json` uses `jsx: "preserve"` for Next. Without this setting, vitest cannot compile the `.tsx` page when the test imports it. The setting affects only how tests compile JSX. It does not change the app build.

## app/dashboard/page.tsx

This is the fix for the failed gates. The file had `import Stripe from "stripe"` and never used it. That tripped the `@typescript-eslint/no-unused-vars` rule. The same lint runs inside `next build`, so the build failed. The tests gate runs the build first, so it failed too. I removed the import. Nothing else in the file changed. The project rules also say pages must not call Stripe directly, so the import did not belong there.

## Why the pieces fit together

The page change is tiny, but the gates look at more than the page. The coverage gate needs a test on the changed file. A test on a `.tsx` page needs the JSX setting. The tests gate needs a passing build. The build needs clean lint. So each of the four files exists for a reason tied to the one line of wording. None of them adds behavior for users beyond the new sentence.

## How I checked

I ran eslint on the dashboard file with no findings. I ran vitest: 8 files passed, 1 skipped, 18 tests passed, 2 skipped. I loaded the running app's home page. The HTML held the new paragraph and the Sign in link. A screenshot shows the same.

## What was not tested

I did not run the full `next build` myself. The sandbox app rebuilt successfully after my edit, which is indirect evidence. I did not click the Sign in link in a browser. I did not open the dashboard, which needs a database sign-in. I did not record a video.
