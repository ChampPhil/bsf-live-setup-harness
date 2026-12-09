## The problem

Someone asked for the line under the Ledgerly heading on the home page to change. It was a long sentence about invoices and Stripe. They wanted it to say "Get paid faster, with less chasing." The home page is the first thing a visitor sees, so the wording matters.

A first attempt made that change. It was held back by something unrelated. The dashboard page had an import of Stripe that nothing used. The project's lint rules reject unused imports. The production build runs the same lint, so the build failed and the tests could not run.

## The idea

The fix is small on purpose. A short change is easy to review and easy to undo.

Make the one-line wording change and nothing more. Cover it with a small test so it cannot quietly change back. Remove the unused import, since without that the build cannot pass.

## How it works, step by step

1. The home page component returns a heading, a paragraph and a Sign in link.
2. The paragraph text is replaced with the new wording.
3. A new test renders that component to HTML and checks the new text is there and the old text is gone. It also checks the heading and the link.
4. To let the test read the page file, the test runner is told how to handle JSX. This touches test setup only.
5. In the dashboard page, the unused Stripe import is deleted. The build then passes lint.

## What we chose not to do

We did not touch the README or the page metadata description. They use different wording, and the request covered only the home page line. We did not rewrite the heading. We did not add a separate lint exception for the dashboard import. Deleting a line nothing uses is simpler and honest. We did not move Stripe code anywhere, because the dashboard never needed it.

## What to watch for

The dashboard fix is outside the literal request. It was needed because the build failed without it. A reviewer should confirm that removing the import changes nothing on the dashboard. It was never used, so it should not. The test setting for JSX only affects tests. If someone later adds more page tests, they can reuse it. Visitors will see only the new sentence on the home page. Everything else on the page looks as before.

No other files need to change for this request.
