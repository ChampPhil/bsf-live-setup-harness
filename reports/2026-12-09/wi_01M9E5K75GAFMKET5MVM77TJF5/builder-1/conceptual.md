## The problem

The home page shows a short line under the "Ledgerly" heading. The person who asked wanted that line changed. The new line is "Get paid faster, with less chasing." The old line was a sentence about sending invoices, taking card payments through Stripe and seeing what is owed.

This is a wording change only. Nobody asked for a new layout. Nobody asked for new links. Nobody asked for any change in how the product behaves.

## The idea

Change the one paragraph and nothing else. There was no test for this page at all. So I added a small one. It protects the new wording. It also means the repository's coverage check can see the changed line. The test needs one test-runner setting so it can load the page file.

## How it works, step by step

1. A visitor opens `/`. Next.js runs the Home component in `app/page.tsx`.
2. The component prints the heading, which starts with the product name.
3. It then prints the paragraph, which now holds the new sentence.
4. It then prints the Sign in link to `/login`.
5. The new test runs the same component and turns the result into HTML text.
6. The test checks that the new sentence is there and the old one is not.
7. It also checks that the heading starts with Ledgerly and the link points to `/login`.
8. The test-runner setting tells the test tool how to translate the page's markup, so step 5 can load the file.

## What we chose not to do

We did not touch the README description. We did not touch the site's metadata description. Both use different wording, and the request did not cover them.

We did not change the heading or the link. We did not fix the unrelated lint error in the dashboard page. That error stops the app building in this sandbox. It is a separate piece of work and nobody asked for it.

## What to watch for

The page could not be viewed in the running app in this run. The app does not build in the sandbox because of that dashboard lint error. So the wording is verified by the render test only. A person should open `/` once the build is fixed.

The test-runner setting affects only how tests compile. It does not change the production build. If a later test imports another `.tsx` file, the same setting will apply to it.
