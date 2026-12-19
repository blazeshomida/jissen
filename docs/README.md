# Docs

Technical decisions for Jissen. Product direction, research and planning live in the owner's Notion workspace; implementation lives in GitHub issues and pull requests.

## Decisions

| Record | Summary |
| --- | --- |
| [0001 — Clients: web-first, Expo later](decisions/0001-clients-web-first.md) | Vite+ and TanStack Router for the web client (designed mobile-first); Expo for a future mobile app |
| [0002 — Navigation model](decisions/0002-navigation-model.md) | Home launcher, app registry over router routes, command palette overlay |
| [0003 — iOS type scale and system colors](decisions/0003-ios-design-tokens.md) | iOS text styles as tokens, system font with Inter fallback, iOS system and semantic colors |
| [0004 — shadcn Luma style and translucent material](decisions/0004-shadcn-luma-style.md) | shadcn `base-luma` components with iOS text tokens, one translucent material for floating surfaces |
| [0005 — Phone search and stack header](decisions/0005-phone-navigation-patterns.md) | iOS bottom search and search sheet on phones, round Back button, centered title and action capsule; desktop toolbar from md |
