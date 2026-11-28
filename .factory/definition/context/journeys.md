# Journeys

The things a person does in this product. Setup writes this file from `journeys.json`; edit that file, not this one.

## View the status board

How a person gets there: Open the app's root page at http://127.0.0.1:3000/ in a browser.
What proves it: The page shows the heading "Status" and, below it, the value of NEXT_PUBLIC_SOME_KEY (not "missing").
Signed in: no
How the sandbox tests it: Build, start the server on 127.0.0.1:3000, load / and check the Status heading and the NEXT_PUBLIC_SOME_KEY value.
Proved by the check: Status page build
