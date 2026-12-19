# Web client instructions

Read the [root instructions](../AGENTS.md) first.

## Ownership

- `src/router.tsx` owns code-based TanStack Router route definitions. TanStack Router is the routing authority.
- `src/apps/` holds one folder per application (Home, Settings, Accounts and later others). Apps own their screens, local state and fixtures.
- `src/shell/appCatalog.ts` holds app identity (id, label, keywords, entry path) as plain TypeScript for reuse by a future native client. `src/shell/registry.ts` adds web-only icons and checks each path against the route tree at compile time. The registry points at routes; it never defines them.
- `src/index.css` and `components.json` own Tailwind and the shadcn theme (`base-luma`, Base UI primitives; see [decision 0004](../../docs/decisions/0004-shadcn-luma-style.md)).
- `src/components/ui/` holds shadcn components added with `pnpm exec shadcn add <name>`. Keep them close to what the CLI writes so `shadcn add --diff` stays readable; a lint override in `tooling/lint.ts` covers their upstream patterns.

## UI components

Build screens from shadcn components before writing custom markup. Follow the vendored [shadcn skill](.claude/skills/shadcn/SKILL.md) (installed with `pnpm dlx skills add shadcn/ui --skill shadcn`, pinned in `skills-lock.json`; update it the same way, never by hand). In short:

- Check `src/components/ui/` and `pnpm exec shadcn search` first, and read `pnpm exec shadcn docs <name>` before using a component.
- Use variants and semantic tokens (`bg-muted`, `text-gain`, `text-loss`, `text-link`), not raw palette colors or `dark:` overrides. Add new tokens to `src/index.css`.
- Use the `render` prop for custom Base UI triggers. For links styled as buttons, put `buttonVariants()` on the TanStack `Link`, because `Button` with `render` adds `role="button"`.
- The command palette is shadcn `Command` (cmdk) with `shouldFilter={false}`; matching stays in `src/shell/commands.ts`.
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
