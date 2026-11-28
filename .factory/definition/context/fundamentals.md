# Fundamentals — bsf-live-setup-harness

## Dominant patterns

| Concern | The pattern here | Source |
| --- | --- | --- |
| Config | Read `process.env` directly with a fallback (`PORT` → 3000, key → "missing") | src/server.mjs |
| Build | Copy-only step; start depends on `dist/` existing | build.mjs |

## Product intent

A harness for checking that setup recipes build before starting and set `NEXT_PUBLIC_` names.

## Taste

Not found; the repo is too small to show one.

## Deliberate exceptions

None found.
