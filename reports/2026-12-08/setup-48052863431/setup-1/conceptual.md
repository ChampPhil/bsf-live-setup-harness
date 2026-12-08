## The problem

Two helper agents tried to take screenshots of an invoicing app called Ledgerly. Each started the app by hand in its development mode and it worked. Then each reported that the factory's sandbox recipe did not start it. One said the pages were missing a start command. The other said the same about the data side of the app.

The cost of a wrong report is real. Someone could spend a day writing a second start step. That step would fight the first one for the same port. Or someone could stop trusting the recipe, and every later check would carry that doubt.

That matters because a recipe that cannot start the app leaves later agents unable to check their work.

## The idea

Think of a restaurant with one kitchen and two serving windows. One window hands out pages. The other hands out data. Both are fed by the same kitchen. A diner who asks for a second kitchen only gets in the way.

Ledgerly works that way. The pages and the API are one program. The recipe already starts that program. So the reports describe a gap that does not exist.

## How it works, step by step

1. The sandbox installs packages with `npm ci` and builds the app with `npm run build`.
2. It starts a Postgres database in a container. Postgres is the database that stores invoices.
3. It migrates the database and fills it with sample invoices, such as INV-1001.
4. It starts the app with `npm run start -- -p 3000`. This serves the pages, such as `/invoices`, and the API, such as `/api/health`.
5. A sign-in script makes a session for the sample user alice. Pages behind sign-in can then be opened.
6. Three checks fetch pages and confirm they show real data: sign-in, Postgres and Stripe.

## What we chose not to do

We did not switch to `next dev` bound to `127.0.0.1`. The app's sign-in library expects the address `localhost`. Mixing the two can break sessions. We also did not add a second start command, because the one program already serves both surfaces.

## What to watch for

The recipe runs the production build, not the development server. A later change must keep `npm run build` working. If the app ever splits its API into a separate program, the recipe must start that program too. Stripe checkout and webhooks remain unproven until a working test key exists.


One more point for a newcomer. The recipe is a promise to every later agent. It says: run these commands in this order and the app will stand up with sample data. Agents never read the owner's private settings, so the recipe only names them. That is why this round writes down a decision and leaves the commands alone. A true recipe that is left alone is worth more than a changed one that nobody has tested.
