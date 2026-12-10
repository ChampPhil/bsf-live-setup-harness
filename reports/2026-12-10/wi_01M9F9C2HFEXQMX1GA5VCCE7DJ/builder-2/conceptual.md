## The problem
Someone opening the Ledgerly home page saw a heading, a tagline and a Sign in link, and nothing that said which year it is. The request was for a small line such as "Ledgerly 2026" at the bottom.

## The idea
Think of the line at the bottom of a printed letter. It is built from two facts: the app's name and today's year. It is filled in each time the page is asked for, so it is never out of date.

## How it works, step by step
1. A visitor opens the home page.
2. The page asks for the app's name, which is "Ledgerly" unless the site was renamed.
3. The page reads the server's clock and takes the four-digit year.
4. A helper joins the two with a space, giving "Ledgerly 2026".
5. The page shows that text in a footer under the Sign in link.

## What we chose not to do
We did not add a footer to every page. Only the home page changes. We did not compute the year in the browser.

## What to watch for
The page must stay rendered on each request. If that setting is removed, the year freezes at the build date. A test now guards this.

## A closer look at the example
Take a visitor who arrives on 10 December 2026. They load the home page and read the heading, the tagline and the Sign in link, as before. Below those they now see "Ledgerly 2026". If the same visitor came back on 2 January 2027, the page would say "Ledgerly 2027" without anyone redeploying anything. That is the reason the page is rendered fresh for each visitor instead of being saved once.

## Why the helper is separate
The joining of name and year lives in its own small function. A function with no side effects is easy to test: give it a name and a date, check the text. Two tests do that, one with the real app name and one with a different name and a later year, which shows both the rename case and the year rollover case.

## Who is affected
Only people who open the home page. Signed-in screens such as the dashboard, the invoice list and the billing settings look exactly as they did. The footer has no styling, no links and no extra text, as the request asked.

A later change that adds a site-wide footer would need to remove this one, or the line would appear twice on the home page.
