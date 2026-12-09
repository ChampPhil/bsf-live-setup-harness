## The problem

A person asked the factory to set up Ledgerly, an invoicing app. The factory tried to build it. The build stopped. No page ever opened, so nothing could be checked.

The cause was small. One file imports a Stripe tool it never uses. The app's style checker calls that an error. The build runs that checker, so it failed.

## The idea

Think of building a house and inspecting it. The build crew should not stop work because an inspector found one unused light fitting. The inspection is separate. So we let the build go on, and leave the style inspection to the factory's own later checks.

## How it works, step by step

1. The factory reads the recipe for how to build Ledgerly.
2. It runs the repo's own build script, now told to skip the style pass.
3. The code is still compiled and its types are still checked.
4. The factory starts the database and the app.
5. It opens the login page, the dashboard and the billing page to prove they work.

## What we chose not to do

We did not edit the app's code to remove the unused import. Setup changes are not kept in the repo, and the fault belongs to the app's owners. We did not change the sandbox's database, sign-in or Stripe design. Those had not failed.

## What to watch for

The unused import is still there. The factory's static checks should report it, and a normal change can fix it. If the owners fix it, the skip flag can be removed. A reviewer should decide whether skipping lint in the build is acceptable.

## Why the fix is shaped this way

The recipe has a clear job. It says how to install, build, run and test the app so a machine can do it with no person present. It is not a place to judge code style. The factory already has separate gates that count style findings per file. So a style error in the build is counted twice, once in the gate and once as a broken build. Only the gate should count it.

The change is deliberately narrow. The trial showed that the install, the database and the sign-in design reached the build step without trouble. Redesigning them would risk breaking what works. One failed step gets one repair.

## An example from the next trial

Suppose the build now passes. The factory starts Postgres and loads demo data, including the user alice@acme.test. It makes a session for her and opens `/dashboard`. The page shows the word "Outstanding". That proves three things at once: the app runs, the database is reached, and sign-in works. Before this change none of that could be seen.
