# Contributing to getuser-cli

The terminal client for Getuser — it talks to the edge API, manages the local
session and renders the plan in the terminal.

## Setup

```bash
npm ci
npm run dev -- --help     # tsx runs src/index.ts directly
npm run build             # tsc → dist/
```

Point the CLI at a local stack with `GETUSER_API=http://127.0.0.1:8080`,
otherwise it targets production.

## Verify before pushing

```bash
npm run build   # typecheck via tsc
npm test        # node --test (unit + subprocess smoke tests)
```

## Contract rules that PRs must not break

- **The human story goes to stderr, `--json` documents to stdout.**
  Never `console.log` human prose — scripts pipe stdout.
- **`fail(code, msg)` is the only exit path** with a message — exit codes are
  part of the contract: 2 usage, 3 auth/scope, 4 conflict, 5 service/network.
- **`readToken()`/`writeToken()` own the session** — never print or log a
  token; the file is `0600` by design.
- **Validation in `yaml.ts` mirrors the service** — a rule change here must
  match the backend's rules (and vice versa).
- One file per command in `src/commands/`, re-exported through `commands.ts`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org) — release-please
reads them for semver and the changelog:

- `feat:` → minor, `fix:` → patch, `feat!:` / `BREAKING CHANGE:` → major
- `test:`, `chore:`, `refactor:`, `docs:`, `perf:`, `ci:` → no release

Imperative subject ≤72 chars; the body explains **why** — the diff shows what.

## Pull requests

One concern per PR. New behavior needs tests; a fix needs a test that failed
before it. No tokens or `.env` values anywhere.
