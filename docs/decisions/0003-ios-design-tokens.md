# 0003 — iOS type scale and system colors

**Status:** accepted, December 19, 2026

## Decision

- The web client follows iOS typography. Each iOS text style (Large Title through Caption 2) is a Tailwind `text-*` token that sets size, line height, weight and tracking together, in rem so browser zoom and font size settings scale it. iOS default Dynamic Type sizes apply on small screens and macOS sizes from the `lg` breakpoint (1024 px), keeping desktop screens dense.
- The font stack is `-apple-system, BlinkMacSystemFont, "Inter Variable", sans-serif`. Apple devices draw their own installed SF font; every other device uses Inter (SIL Open Font License 1.1) with its optical size axis.
- Colors follow the iOS 26 system palette (Apple HIG, Color, June 2025 values) and the iOS grouped semantic colors, with light, dark and increased-contrast (`prefers-contrast: more`) variants. The shadcn theme variables point at these colors, so shadcn components keep working.
- Fills, icons and chart marks use the default hues. Colored text uses `-text` hues: Apple's increased-contrast values, darkened in light mode where needed to reach WCAG AA (4.5:1) on the grouped background. Secondary label is darker than Apple's in light mode for the same reason. A unit test checks these pairs.
- The accent is system blue. Gains are green and losses red, always with a sign.

## Licensing

- SF Pro, SF Mono and SF Symbols are licensed by Apple for creating mock-ups of interfaces for Apple platforms. They are never bundled, self-hosted or loaded from a CDN. The system font keywords only ask the operating system for its own font, so nothing is distributed.
- Icons stay Lucide (ISC).
- Color values are used as values only. The UI shows no Apple names, logos or glyphs.

## Not in this decision

Liquid Glass materials, iOS corner radii and spacing (see [0004](0004-shadcn-luma-style.md) for the shadcn Luma style), following the iPhone text size setting (`-apple-system-body`), and a red-up color option.

## Update (December 19, 2026): shadcn colors

Blaze switched surface, text and control colors back to shadcn's neutral theme (Tailwind neutral values in hex). The iOS type scale stays, and the iOS system hues stay for status colors shadcn doesn't define: links, gain, loss, warning and destructive. Two changes from shadcn's defaults:

- Light mode uses neutral-100 (`#f5f5f5`) for the page, so white cards stand out, with muted text at `#707070`, one step darker than `#737373`, to keep 4.5:1 on that page.
- Dark mode uses a true black page. Cards are `#171717` with a hairline edge (`--material-edge`) and a faint top highlight in `--card-shadow`, because drop shadows don't show on black.
