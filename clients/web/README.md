# Jissen — web client

The web client, designed mobile-first: each screen starts from the smallest viewport, where space forces a decision about what really matters, and gains density and pro tools on larger screens. The first milestone is a mocked shell: a Home launcher, a command palette, Settings and one mock application, with no server or real data.

## Local development

Use Node 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Vite+ commands are available locally via `pnpm exec vp`.

```sh
pnpm exec vp fmt
pnpm exec vp check
pnpm typecheck
pnpm test
pnpm build
pnpm run ready
pnpm e2e
```

## Organization

- `src/apps/`: applications, one folder each.
- `src/components/ui/`: shadcn-generated primitives.
- `src/router.tsx`: TanStack Router route definitions.
- `src/index.css`: Tailwind CSS and the shadcn theme.
- `e2e/`: Playwright tests, run against the production preview.
- `tooling/`: split configuration for plugins, formatting, linting, tests and file patterns.

The shadcn preset is `bIkeymI` (Base Vega, neutral, Inter, Lucide). React Compiler uses inference mode. The toolchain was carried over from [UI Lab](https://github.com/blazeshomida/ui_lab) at `b4e82d5`.
