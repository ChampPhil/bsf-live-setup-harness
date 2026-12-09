## The problem

The app has a health page meant for machines. Its job is to tell whoever asks, such as the hosting platform or a person watching, whether the app is alive and can reach its database. The reply includes a headline flag. Until now, when everything was fine, that flag said no. The same reply said the database was up and carried a real invoice count, so the endpoint contradicted itself: the details said healthy while the headline flag said not. Anyone or anything that reads the flag to decide whether the app is well would conclude it was not. The owners agreed a rule that says otherwise: when the database answers, the page replies with success and the flag set to yes. The code did not keep that rule.

## The idea

Make the headline flag match the facts. When the database answers, the flag says yes. This is a one-word correction in the success path. Nothing about the shape of the reply, the status code, or the failure case needs to change, so we change nothing else. The change is deliberately as small as the rule allows.

## How it works, step by step

1. Someone requests `GET /api/health`.
2. The route asks the database how many invoices exist.
3. If the database answers, the route replies with status 200 and a body saying `ok: true`, `db: "up"`, the invoice count, and whether telemetry is on. Before this change the first of those said `false`; now it says `true`.
4. If the database does not answer, the route replies with status 503 and a body saying `ok: false`, `db: "down"` and the error message. This is exactly as before.

A new test file checks both paths without needing a real database, by substituting a fake database call that either succeeds or fails. We also ran the real app against the sandbox database and saw the corrected reply.

## What we chose not to do

We did not change the down-case reply, even though one could argue about its details, because the rule only speaks about the case where the database is up. We did not add new fields, rename existing ones, or change the status codes. We did not touch the README or runbook, which already describe the endpoint as answering 200 when the database is reachable, so they were never wrong. We also did not add extra checks, such as probing other services, since that would widen what "healthy" means and the owners did not ask for it.

## What to watch for

The one thing that now behaves differently is the `ok` value on a healthy app: it flips from `false` to `true`. If some tool was quietly built around the old wrong value, for example one that treated `ok: false` as normal, it would now see a different answer. That seems unlikely, since the old value said unwell, but it is the only visible difference. When the database is down, nothing differs from before. There is no screen involved, so the proof is the endpoint's own reply, attached to this pull request as a captured response.
