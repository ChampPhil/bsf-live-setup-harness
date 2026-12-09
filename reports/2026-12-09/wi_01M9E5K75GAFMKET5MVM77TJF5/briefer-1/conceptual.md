## The problem

A visitor lands on the home page. Under the heading "Ledgerly: invoices that get paid" they read a long line. It says "Send invoices, take card payments through Stripe, and see what is still owed at a glance."

The owner wanted a shorter promise there. The request was to say: "Get paid faster, with less chasing."

## The idea

Swap one sentence on the page and leave everything else alone. Then add a small test that pins the new sentence. If someone changes it by accident, the test fails.

## How it works, step by step

1. The home page (`app/page.tsx`) holds the sentence. It is the first paragraph after the heading. That paragraph now has the new words.
2. The heading and the Sign in link are not touched. The link still goes to `/login`.
3. A new test (`app/page.test.ts`) builds the page as HTML text. It checks for the new sentence. It checks that the old one is gone. It checks the heading starts with "Ledgerly" and the Sign in link is there.
4. The test runner needed one new setting in `vitest.config.ts`. Without it, it cannot read the page file.

What is verified: the test passes, along with every existing test. The builder saw that directly. What is only claimed: that the real page shows the new line and that Sign in opens the sign-in page. The app would not build because of an old unrelated lint error. No one opened the page. Three of the four acceptance checks were not exercised in the running app. They are the exact text under the heading, the old line being gone, and the heading plus working link.

## What we chose not to do

We did not fix the old lint error in the dashboard page. It is outside this request. It needs a person.

We did not change the README or the page metadata description. They hold different text, and the request did not cover them.

## What to watch for

Merging means trusting the render test for the page text. Check the home page once in a running app. Look for the new line, and click Sign in.

The dashboard lint error blocks the app build. It will block any checks that use the running app until it is fixed.

The new test pins the exact sentence. A later copy change must update the test too.
