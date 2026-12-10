## The problem

The home page of the app had no closing line. The person who asked wanted a small footer there. It should say the app name and the current year, for example "Ledgerly 2026". They asked for nothing else to change.

## The idea

Build the footer text in one tiny function. Show it on the home page only. Make sure the year is worked out when someone visits, not when the app was built. A year frozen at build time would be wrong after the new year arrives, and nobody would notice until then.

## How it works, step by step

1. A visitor opens the home page.
2. The server renders the page fresh for that request. We turned off the build-time shortcut for this page to allow that.
3. The page asks the clock for today's date.
4. It passes the app name and that date to the new helper.
5. The helper returns the name, a space and the year.
6. The page shows that text in a footer below the "Sign in" link.

## What we chose not to do

We did not add a footer to the shared layout. That would put it on every page, and the request was for the home page only. We did not add a copyright sign, links or any other text. We did not touch the tagline, which other work covers. We also did not make the helper read the clock itself. Passing the date in makes it simple to test.

## What to watch for

Because the home page is now rendered per request, it does a little more work than before. For a page this small, that cost is tiny. The year uses the server's clock and time zone, so near midnight on New Year's Eve a visitor in another zone may see the server's year. I checked the footer in the running app's HTML. I did not check the build output, take screenshots, or open the other pages. The other pages are unchanged in the code.

Reviewers should also know that the footer is a plain element with no styling of its own. It inherits whatever the site already applies. If a designer wants it smaller or lighter, that is a separate change. We kept to the request, which asked for a small line and nothing more. The helper is deliberately general, because it takes any name and any date. That is why the tests use a second app name and a later year.
