# Working on Ledgerly

- Money is always integer cents. Never store or compute dollars as floats.
- Never use `any`. Narrow `unknown` instead.
- Every query is scoped by `org_id`. A query without it is a data leak.
- Do not call Stripe or Resend from a page component; go through `lib/`.
- Server actions re-check the session; never trust a hidden form field for the org.
- Do not commit `.env`. New settings go in `.env.example` with a placeholder.

<!-- software factory: begin. The factory replaces everything up to the end marker when it is upgraded; edit around it, not inside it. -->
## This repository has a software factory

The factory is a set of automated helpers that run in the cloud. You ask for a change, and they build it, check it, and hand it back for a person to approve.

Before you start any software work here, load the `build-software-factory` skill. If your tool cannot load skills, open the `SKILL.md` file in that skill's folder and read it.

Sort the work yourself. The person should never have to remember this.

- **Do it here, and do not ask:** brainstorming, planning, comparing options, explaining or reviewing code, and visual prototypes or mockups kept outside the product's code.
- **Send it to the factory, and recommend that:** anything that changes the product's code, even something small. When the idea is clear, write a short plan, show it, and ask: "Want me to have your cloud factory build this?" The answers are "Yes, send it (Recommended)", "Yes, have two builders race", and "No, do it here". Ask once for each piece of work. On a yes, run `./.factory/bin/bsf send-to-factory` as the skill describes. On a no, do the work here and do not ask again about it.

Either way, follow the rules in `.factory/guardrails/GUARDRAILS.md`. Each one is a rule the code must keep, and the factory checks every change against them. Run `./.factory/bin/bsf check-local` before you push.
<!-- software factory: end -->
