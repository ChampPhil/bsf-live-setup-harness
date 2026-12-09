# Working on Ledgerly

- Money is always integer cents. Never store or compute dollars as floats.
- Never use `any`. Narrow `unknown` instead.
- Every query is scoped by `org_id`. A query without it is a data leak.
- Do not call Stripe or Resend from a page component; go through `lib/`.
- Server actions re-check the session; never trust a hidden form field for the org.
- Do not commit `.env`. New settings go in `.env.example` with a placeholder.

<!-- software factory: begin. The factory replaces everything up to the end marker when it is upgraded; edit around it, not inside it. -->
## This repository has a software factory

The factory is a set of automated helpers. You ask for a change, and they build it, check it, and hand it back for a person to approve.

Before you start any software work here, load the `build-software-factory` skill. If your tool cannot load skills, open the `SKILL.md` file in that skill's folder and read it.

Then ask the person which they want: the work done here, on this computer, or handed to the factory.

Either way, follow the rules in `.factory/guardrails/GUARDRAILS.md`. Each one is a rule the code must keep, and the factory checks every change against them.
<!-- software factory: end -->
