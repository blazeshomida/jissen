# Jissen

**Jissen Trading · 実践** — the operating system for your trading business.

A unified workspace for trading research, accounts, execution, journaling and analysis. The name is a provisional working identity.

Design is mobile-first: the smallest screen sets what each view must show, and larger screens add density and pro tools such as charts, grids and node editors.

## Repository

| Path | Purpose | Status |
| --- | --- | --- |
| [`clients/web/`](clients/web/README.md) | Web client, designed mobile-first (React, Vite+, TanStack Router) | Mocked shell in progress |
| `clients/native/` | Mobile app (Expo) | Planned |
| [`server/`](server/README.md) | Rust operational backend | Planned |
| [`docs/`](docs/README.md) | Technical decisions | Active |

Research notebooks, datasets and trading credentials are kept outside this repository.

## Getting started

Use Node 24 and pnpm 11.25.0.

```sh
cd clients/web
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm run ready` for formatting, linting, type checking, unit tests and a production build, and `pnpm e2e` for Playwright smoke tests.

## GitHub Actions

**Web Ready** runs on every pull request and push to `main`. Its `ready` and `e2e` jobs are required checks for merging into `main`. It runs the readiness checks and the Playwright tests without changing files.

**Format** is manual-only. Select a trusted branch in Actions to format tracked files in `clients/web/`, verify them, and commit any changes to that branch. It respects branch protections and never force-pushes.

## License

No license has been chosen yet. All rights reserved.
