## The factory, installed but not running

This adds the factory to the repository: the packed runner in `.factory/bin`,
its definition and guardrails under `.factory/`, and the workflows that run it.
Nothing runs until this is merged.

**Merging this is the approval.** It touches protected paths, so no check can
stand in for a person reading it.

### What to look at

- `assessment.md` — what the factory found in this repository, and what it
  concluded. It is deleted when the setup PR merges, so read it here.
- `.factory/definition/context/practices.md` — the product answers, in your
  words. Everything the factory builds is judged against these.
- `.factory/definition/policy.yaml` — what the factory may change, and what
  is protected from it.

### What happens when you merge

`factory-setup` starts by itself and designs the sandbox: it reads the
repository, brings up what it declares, measures how far verification can
actually go, and opens a second pull request with the result. That one is the
factory switching on.


