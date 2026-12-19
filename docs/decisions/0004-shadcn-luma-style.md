# 0004 — shadcn Luma style and translucent material

**Status:** accepted, December 19, 2026

## Decision

- The web client uses the shadcn `base-luma` style (Base UI primitives) instead of `base-vega`. Luma (shadcn, March 2026) has pill buttons, filled inputs without borders, large card and dialog radii and soft shadows, which is the closest shadcn style to iOS 26 and 27 apps. Rhea (denser) and Maia (outlined pill inputs, flatter cards) were considered.
- Components in `src/components/ui/` are written by `pnpm exec shadcn add <name> --overwrite` with the Luma style. The only local change is swapping Tailwind's default text sizes for the iOS text style tokens from [0003](0003-ios-design-tokens.md): controls use `text-callout`, rows, fields and dialog text `text-body`, titles `text-headline` or `text-title-3`, secondary text `text-subheadline`, and section headings and shortcuts `text-footnote` or `text-caption-1`. Fields stay at `text-body` on every width, so iPhone Safari never zooms into them.
- `shadcn apply` is not used to switch styles, because it rewrites the theme variables in `src/index.css`.
- Floating surfaces use one material, `material-translucent`: the popover color at 70% over a 40 px, 150% saturated backdrop blur. It is shadcn's translucent menu recipe (`menuColor: default-translucent` in `components.json`, which applies it to menu components automatically) and stands in for Apple's standard materials. With `prefers-reduced-transparency: reduce` or `prefers-contrast: more` it falls back to the solid popover color.

## Not in this decision

Liquid Glass (refraction can't be reproduced on the web, and Apple limits it to controls and navigation), the bottom search bar and round back button for phones, and inset grouped lists.
