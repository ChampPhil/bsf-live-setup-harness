## The problem

Think of the app as a shop with a sign on the door that says "open" or "closed". The people who run the shop, and the hosting service that keeps it running, glance at that sign to decide whether everything is fine. If the sign says "closed" while the lights are on and customers are being served, someone may raise an alarm, restart the shop, or stop sending customers.

That is what happened here. The app has a health address that anyone can ask: "are you alive?" The answer has several parts. One part says whether the database, where all invoices are stored, is reachable. Another part is a plain yes-or-no flag called "ok". When the database was working, the reply correctly said the database was up, and it used the success status code. But the yes-or-no flag said no. The reply contradicted itself, and a healthy app looked broken to anyone who read the flag.

The owners wrote this down as a rule: when the database answers, the health check must say "ok" is true. The code did not keep that rule.

## The idea

A health check is a thumbs-up or a thumbs-down. When the database answers, it should show a thumbs-up. The code was holding the thumb down by mistake, in the one place where everything had worked.

The fix is to turn that single thumb the right way up. Nothing else about the reply needs to change. The failure case already showed a thumbs-down, and that is correct, because a missing database is a real problem.

## How it works, step by step

1. Someone, such as the host or a person watching, asks the health address `/api/health`.
2. The route's `GET` function asks the database for a count of invoices. This count is a cheap way to prove that the database answers.
3. If the database answers, the function replies with status 200 and a small JSON body. The body says `db: "up"`, gives the invoice count, and reports whether telemetry (optional usage reporting) is on. Before this change, `ok` in that body was `false`. Now it is `true`.
4. If the database does not answer, the function catches the error and replies with status 503. The body says `ok: false` and `db: "down"`, and includes the error message. This path is untouched.

On the running app after the change, the reply was status 200 with `ok: true`, `db: "up"`, six invoices, and telemetry off.

## What we chose not to do

We did not change the failure reply. It was already right.

We did not add a time limit or extra checks, such as asking the payment provider whether it is reachable. The rule is only about the database, and the request said to change nothing beyond what the rule needs.

We did not touch the invoice count query, even though it is not limited to one organisation. That is an older matter and a separate decision for the owners.

## What to watch for

Anything that reads `ok` from this address will now see `true` when the database is up. That is the intended behaviour, but a script that worked around the old wrong value would now behave differently.

Future changes must keep one thing true: `ok` is true only when the database answers, and the status code and `ok` always agree. The two new tests guard both cases, so a change that flips the flag again will fail them.
