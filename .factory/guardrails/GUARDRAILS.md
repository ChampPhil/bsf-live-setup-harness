# What this repository's code must keep

This file is written by the software factory from its list of guardrails. Do not edit it by hand.
Each guardrail is a rule the code must keep. The factory checks them for you.

## Checked by using the app, every time the part of the app it covers changes

### The home page shows the app name and a working sign-in link

The home page must always show the app name in its heading and a sign-in link that leads to the sign-in page.

Why: A visitor who lands on the home page must see what the app is and be able to get in.
Where: home page

Do:
- Open the home page of the running app.
- Click the sign-in link.

Must be true:
- The page heading starts with the app name Ledgerly.
- The sign-in link opens the sign-in page, not an error or a blank page.
