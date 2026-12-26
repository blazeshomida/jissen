# Agent instructions

## Project and boundaries

Jissen is a trading business platform. This repository holds its clients, its server and technical decisions.

- `clients/web/` is the web client. Design it mobile-first: start from the smallest screen, decide what really matters there, then add density and pro tools as space grows. See [`clients/web/AGENTS.md`](clients/web/AGENTS.md).
- `clients/native/` will hold a future Expo mobile app. Do not create it without a scoped decision.
- `server/` will hold the Rust operational backend. Only a README exists until the first endpoint is scoped.
- `docs/decisions/` records settled technical choices. Product direction lives in the owner's Notion workspace; implementation lives in GitHub issues and pull requests.
- Keep research notebooks, datasets, provider credentials and account data out of this public repository. Nothing in this repository authorizes live trading or access to restricted data.
- Logic meant to be shared with a future native client (app registry, domain types, validation, API client) stays in plain TypeScript modules with no router or DOM imports.

## Shared engineering guidance

Read relevant `skills/<name>/SKILL.md` entrypoints and pertinent references from [Skills at the reviewed revision](https://github.com/blazeshomida/skills/tree/8ee7f5a5dc002128ae4e840c2270dc40761e2729/skills). Native installation is optional. If unavailable, follow local essentials and report material gaps.

| Work | Skills |
| --- | --- |
| Planning and decisions | grilling, linear-planning |
| Setup and dependencies | project-setup, dependency-management, ci-cd |
| JavaScript and TypeScript | javascript, typescript, code-safety |
| Design and code organization | software-design, web-ui, accessibility, interaction-design, visual-design, data-visualization |
| Testing and review | testing, debugging, code-review |
| Git and integration | git-commit, git-worktree, pull-request |

## Working rules

- Inspect the current repository and actual contracts before editing. Preserve user work.
- Prefer simple, correct, cohesive implementations; add dependencies, shared infrastructure or cross-area conventions only when concrete needs justify them.
- Preserve strict TypeScript. Fix types and narrow untrusted values rather than using unsafe casts, suppressions or weakened checks.
- Use scoped commit and PR titles in the format `tag(scope): gitmoji imperative title`. Use meaningful commits and cohesive PRs.
- Keep PR CI read-only. The manually dispatched formatter may commit only tracked formatting changes on the selected trusted branch after readiness checks. Never use privileged PR-target automation or force-push to bypass protections.
- Verify with appropriate local checks and representative interaction evidence. Report the exact revision, actual checks, limitations and follow-ups. Do not merge, publish, deploy, rewrite published history or delete branches without applicable authorization.
