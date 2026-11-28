# Runbook — bsf-live-setup-harness

## Build

```bash
npm run build
```

`build.mjs` copies `src/server.mjs` to `dist/server.mjs` (gitignored). Start fails without it.

## Run

```bash
PORT=3000 npm start
```

Listens on 127.0.0.1:3000 and serves `<h1>Status</h1><p>$NEXT_PUBLIC_SOME_KEY</p>`.

## Test

```bash
npm test
```

Coverage (lcov at `coverage/lcov.info`):

```bash
mkdir -p coverage && node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination=coverage/lcov.info test/home.test.mjs
```

## Seed

None; the app stores no data.

## Commands that change persistent state

None.

## Services this app needs

None.

## The sandbox's environment

| Variable | Value in the sandbox |
| --- | --- |
| `NEXT_PUBLIC_SOME_KEY` | `dev-placeholder-not-production` |
| `PORT` | `3000` |
