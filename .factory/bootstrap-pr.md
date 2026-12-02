## The factory, installed but not running

This adds the factory to the repository: the packed runner in `.factory/bin`,
its definition and guardrails under `.factory/`, and the workflows that run it.
Nothing runs until this is merged.

**Merging this is the approval.** It touches protected paths, so no check can
stand in for a person reading it.

### What to look at

- `assessment.md` — what the factory found in this repository, and what it
  concluded. Read it here; the final setup PR cleans it up on merge.
- `.factory/definition/context/practices.md` — the product answers, in your
  words. Everything the factory builds is judged against these.
- `.factory/definition/policy.yaml` — what the factory may change, and what
  is protected from it.

### What happens when you merge

Nothing starts automatically on merge (so no surprise cloud spend). Your coding
agent continues setup locally on a `factory/setup` branch — designing the sandbox,
verifying it via `factory-setup-boot.yml` on GitHub Actions, proving guardrails,
and opening the final setup PR that switches the factory on.

Built with [Build Your Software Factory](https://github.com/ChampPhil/build-software-factory) by Philip Valcin
