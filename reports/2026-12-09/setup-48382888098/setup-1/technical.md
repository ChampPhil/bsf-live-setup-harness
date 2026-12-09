## Start here

Ledgerly is a web app for small studios. It lets them send invoices and take card payments. This setup change makes the factory able to build and run it.

The parts are few. The app is a Next.js program. It stores data in Postgres, a database. The sandbox starts a throwaway Postgres. A small script (`.factory/sandbox/stubs/sign-in/mint.mjs`) makes a signed-in session. Stripe, the payment company, is reached with real test keys.

The last trial failed at the build step. This change fixes only that. The recipe lives in `.factory/sandbox/manifest.json`.

## .factory/sandbox/manifest.json

This file is the sandbox recipe. It lists the install, build, run and test commands, the services and the environment names.

Before, `commands.build` was `npm run build`. That runs `next build`. Next.js checks the code with ESLint, a style checker, during the build. It found an unused import of `Stripe` in `app/dashboard/page.tsx`. The checker treats that as an error, so the build stopped with exit 1.

Now `commands.build` is `npm run build -- --no-lint`. The repo's own build script still runs. Only the lint pass inside it is skipped. Compiling and type checking still happen.

Why: the unused import is a fault in the app's own code, not in the sandbox. Lint is checked by the factory's own gates. The skipped step is recorded under `dropped`.

Everything else is unchanged. The database, the sign-in session, the Stripe test keys and the full `npm test` command all stay as they were.

## Order of events

1. Install with `npm ci`.
2. Build with the new command.
3. Start Postgres, run migrations, then seed.
4. Start the app on port 3000 and probe the pages.

## How the build step works in detail

The build script in `package.json` is `next build`. Next.js is the framework the app is written in. The build does four things in order. It compiles the code. It runs ESLint over the pages. It checks the types. Then it writes the optimized pages.

The trial's log showed the first step passing ("Compiled successfully"). The second step then printed one error and stopped. The error was `'Stripe' is defined but never used`, from the rule `@typescript-eslint/no-unused-vars`. It sits on line 5 of `app/dashboard/page.tsx`, which is the dashboard page. That page imports the `Stripe` class from the `stripe` package and never uses it. The AGENTS.md rule says pages must reach Stripe through `lib/`, so the import is also against the house rules. Fixing it is a normal code change, not a setup task.

The flag `--no-lint` is passed through npm with the `--` separator. npm hands everything after it to `next build`. The command is still the repo's own script, so any change the owners make to that script still applies.

## Cross-cutting facts

- The environment names that start with `NEXT_PUBLIC_` are read at build time. `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` comes from the runner's secret store by name. The recipe never holds its value.
- The run command is `npx next start -H 0.0.0.0 -p 3000`, so the app answers on `http://localhost:3000`. This matches `NEXTAUTH_URL`, which next-auth needs to accept cookies.
- The seed script is safe to run twice. The migration runs once per sandbox.
- If the build still fails after this change, the next cause is in the compile or type step, not in lint.

## What was not tested

The build was not rerun in the agent sandbox, because the trial runs on the runner. The next trial will show whether the build now passes and the three probes succeed. Resend email is not exercised; the log transport is used.
