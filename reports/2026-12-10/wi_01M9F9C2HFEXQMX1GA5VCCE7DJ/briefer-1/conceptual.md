## The problem

A visitor lands on the home page of Ledgerly, an invoicing app. They see a heading, a short tagline and a Sign in link. The page ends there.

The request was small. Add a footer line with the app name and the current year, such as "Ledgerly 2026". Change nothing else.

## The idea

Think of a printed letter with a line at the bottom stamped on the day it is sent. The year is not written in advance. It is stamped each time someone asks for the page.

So the page builds its last line fresh for every visitor. It joins the app's name to the year on the server's clock.

## How it works, step by step

1. A visitor opens the home page, the page at `/`.
2. The server runs the home page code in `app/page.tsx`. A setting there tells the framework to build the page on every request. Without it the page is built once, ahead of time, and the year would freeze.
3. The page asks `appName()` for the app's name. That function is in `lib/brand.ts`. It returns the configured name or "Ledgerly".
4. The page reads the current time with `new Date()`.
5. It passes both to the new function `footerText`. The function returns the name, a space and the four-digit year.
6. The page draws that text in a footer element below the Sign in link.

The builder fetched the running page and saw `Ledgerly 2026` in a footer after the Sign in paragraph. Two new unit tests cover the function. One checks "Ledgerly 2026". The other checks "Acme 2031", which covers a renamed app and a later year.

## What we chose not to do

We did not put the footer in the shared layout. That would show it on every page. The request said the home page only.

We did not write the year by hand. It would go stale each January.

We did not add a date library. One call to read the year is enough.

## What to watch for

The briefing is thin on proof. Nobody other than the builder checked this change. The builder did not click Sign in, run the build or open the other pages. Those pages were not edited, so they should look as before, but nobody looked.

Making the home page dynamic means the server builds it on every visit. That costs a little more than serving a prebuilt page. The page is tiny, so the cost is small.

The year comes from the server's local clock. Near midnight on 31 December it can differ from the year in a visitor's time zone.

A future change must keep the heading starting with the app name and Sign in leading to the sign-in page. The factory checks both by using the app.
