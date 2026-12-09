## Start here

The change touches one file. That file is `app/page.tsx`. It is the React server component for the home page at `/`.

The page has three parts. First comes a heading. It is built from the brand name, which `appName()` returns from `lib/brand`. The heading ends with ": invoices that get paid". Second comes a descriptive paragraph. Third comes a paragraph that holds a "Sign in" link to `/login`.

Only the descriptive paragraph is edited. Nothing in `lib/` changes. The database is not touched. Stripe and Resend are not involved. No route changes. So the AGENTS.md rules about cents, `org_id` scoping, `any` and server actions do not come into play.

## What changed, file by file

### `app/page.tsx`

The first `<p>` under the `<h1>` used to carry the old tagline. That tagline was a feature list. It named Stripe and talked about what is owed. The paragraph now reads: "Invoices that get paid, without the chasing."

The edit is one line. Only the text inside the `<p>` element was replaced. The element itself is the same. It sits in the same place, directly under the `<h1>`. It still has no attributes.

The `<h1>` still starts with the brand name. The Sign in anchor still points at `/login`. The home-page guardrail in `.factory/guardrails/GUARDRAILS.md` requires both. No imports were added or removed. No props, state or styles were touched.

Why a plain text swap and nothing more? The request asked only to reword the line under the heading. Before the change, I searched the repository for the old sentence. It appeared only in this file. So no test, journey or doc needed an edit alongside it.

The paragraph is plain JSX text. No variable, helper or translation file feeds it. So there is no second place to keep in sync. A reader who wants to change the line again edits this one spot.

## How it was checked

After the edit, I waited for the sandbox app to rebuild. Until it does, the app serves the old page. Then I fetched `/` from the running app.

The served HTML now contains this markup: `<h1>Ledgerly: invoices that get paid</h1><p>Invoices that get paid, without the chasing.</p><p><a href="/login">Sign in</a></p>`. The old sentence is gone. I also took a screenshot of the page in a browser. It is saved as `files/after.png` and listed in the evidence manifest.

No unit test was added. Vitest here runs in the node environment. It includes only `**/*.test.ts` files. The project has no DOM renderer. A test of a rendered paragraph would need new tooling. A one-line copy edit does not justify that.

## What was not tested

- I clicked the Sign in link in a browser. I did not read back the resulting page. So I did not observe the move to `/login`. I only saw `href="/login"` in the served HTML.
- I did not record a video. The change is a static text edit.
- I looked at one screenshot size only. I did not check other window sizes.
- I did not run the full test suite or a type check. No logic changed.
