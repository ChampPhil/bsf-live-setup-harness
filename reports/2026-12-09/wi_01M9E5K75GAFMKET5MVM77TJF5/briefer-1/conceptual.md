## The problem

A visitor opens the Ledgerly home page. Under the big heading they read a long line. It says the app sends invoices, takes card payments through Stripe, and shows what is still owed.

The owner wanted a shorter line that sells the benefit. The new line is "Get paid faster, with less chasing."

## The idea

Think of a shop sign. We swap the words on the sign and leave the frame alone. The heading and the Sign in link stay as they were.

We also add a small check that reads the sign every time the tests run. If someone changes the words by accident, the check fails.

## How it works, step by step

1. A visitor opens the home page. The page is a small component in `app/page.tsx`.
2. It draws a heading that starts with the app name, "Ledgerly".
3. Under it, it draws one paragraph. That paragraph now holds the new line.
4. Below that, it draws a Sign in link that points to `/login`.
5. The new test in `app/page.test.ts` draws the page to plain HTML. It checks for the new line, checks the old line is gone, and checks the heading and link.
6. To let the test load a page written with JSX, `vitest.config.ts` tells the test tool to compile JSX itself. JSX is the tag-like syntax used in page files.
7. One more edit removes an import of Stripe from the dashboard page. Nothing used it, and it made the build fail.

The verifier opened the running app. It saw the new line under the heading. It clicked Sign in and reached the sign-in page.

## What we chose not to do

We did not change the README or the page description in the site layout. They hold different wording, and the request did not cover them.

We did not make the test render the page in a browser. The test tool only runs plain `.ts` files, so rendering to HTML was simpler.

## What to watch for

The test pins the exact words. Any later wording change must update the test too.

The test setup now compiles JSX for every test. The verifier saw no test removed or skipped. Test results: 18 passed and 2 skipped; the skipped ones were already skipped before this change.

The dashboard edit was not in the plan. It is only a deleted unused line, but it is worth a glance. The rule that pages never import Stripe directly is kept.
