# Web client instructions

Read the [root instructions](../AGENTS.md) first.

## Ownership

- `src/router.tsx` owns code-based TanStack Router route definitions. TanStack Router is the routing authority.
- `src/apps/` holds one folder per application (Home, Settings, Accounts and later others). Apps own their screens, local state and fixtures.
- `src/shell/appCatalog.ts` holds app identity (id, label, keywords, entry path) as plain TypeScript for reuse by a future native client. `src/shell/registry.ts` adds web-only icons and checks each path against the route tree at compile time. The registry points at routes; it never defines them.
- `src/index.css` and `components.json` own Tailwind and the shadcn theme (`base-vega`, Base UI primitives).
- `vite.config.ts` composes configuration owned by `tooling/`. Preserve the minimal Vite+ compatibility catalog and override, strict TypeScript and the stable Babel React Compiler in inference mode.

## Mock data

Until the server exists, data comes from typed local fixtures shaped like the future API: money and prices as decimal strings, timestamps as UTC ISO 8601 strings, stable string identifiers.

## Commands

From `clients/web/`, use the declared pnpm version and Node 24.

| Task                 | Command                                                         |
| -------------------- | --------------------------------------------------------------- |
| Install              | `pnpm install --frozen-lockfile`                                |
| Development          | `pnpm dev`                                                      |
| Format               | `pnpm exec vp fmt`                                              |
| Check                | `pnpm exec vp check`                                            |
| Type check           | `pnpm typecheck`                                                |
| Unit tests           | `pnpm test`                                                     |
| End-to-end tests     | `pnpm e2e` (first run: `pnpm exec playwright install chromium`) |
| Build                | `pnpm build`                                                    |
| All readiness checks | `pnpm run ready`                                                |
