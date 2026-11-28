# Feature map — bsf-live-setup-harness

A tiny Node harness app: one HTTP status page, built by copying a file into `dist/`.

## Feature folders

| Folder | Owns | Depends on |
| --- | --- | --- |
| `src/` | `server.mjs` (the status page server) and `client.mjs` (the browser-side read of `NEXT_PUBLIC_SOME_KEY`) | node:http |

## Shared

| Folder | What it is | Rule |
| --- | --- | --- |
| `test/` | `home.test.mjs`, the whole test suite | Run whole, not sliced |

## Where things go

- **A new feature** gets its own folder under `src/`.
- **Something used by two features** moves to a shared folder, and not before the second use.
- **Nothing in a feature folder imports from another feature folder.**

## Not in this repo

No database, auth, third-party API or framework.
