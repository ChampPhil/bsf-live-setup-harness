## The problem

Imagine a hosting service that pings your app every few seconds and asks, "are you alive?" The app has a special address for this, called the health check. The answer is a short message with a few fields. One field is meant to be the overall verdict. Another says whether the database is reachable.

Until now, when the database was working, the app said the database was up but also said the verdict was "not ok". The message contradicted itself. A monitor that trusts the verdict would believe a healthy app was broken. The host might restart it, or the person watching might get a false alarm.

## The idea

The verdict should match the facts. Think of a doctor's note that lists "heart: fine, lungs: fine" and then concludes "patient: unwell". The conclusion needs to follow from the findings. Here the rule is simple. If the database answers, the verdict is "ok". If it does not, the verdict is "not ok".

## How it works, step by step

1. The host asks the app's health address for its status.
2. The app asks the database a cheap question: how many invoices are there?
3. The database answers. The app replies with status 200 and `ok: true`, `db: "up"`, the invoice count, and whether telemetry is on. The `ok` value used to be `false` here. That was the bug.
4. If the database does not answer, the app replies with status 503 and `ok: false`, `db: "down"` and the error text. This part was already correct.
5. The host reads the verdict and now agrees with what the app knows.

## What we chose not to do

We changed nothing else about the reply. We did not rename fields, add new checks such as disk or memory, or change the failure status code. Each of those would change what monitors already read, and nobody asked for it. We also did not make `ok` depend on telemetry, because the guardrail ties the verdict to the database only.

## What to watch for

Anything that reads the health address and treated `ok: false` as normal would now see `true`. That is the intended fix, but it is the one visible difference. The failure reply is the same as before. There is no screen to look at; the change shows only in the JSON reply.

A second thing to know: the health reply is a contract with outside tools. Hosts and dashboards were written against the field names, so keeping every name and the failure status identical means nothing downstream has to be updated. Only the one wrong value moves.
