# 0005 — Phone search and stack header

**Status:** accepted, December 19, 2026

## Pattern brief (iOS 26 and 27)

From Apple's Human Interface Guidelines (Search fields, updated June 8, 2026; Toolbars; Tab bars) and iOS 27 Settings, Sounds & Haptics, Music and Photos screenshots.

- **Bottom search.** "Place search at the bottom if there's room." Settings uses a floating search field as the only bottom item. Search goes at the top only when there is no bottom bar or content at the bottom matters more.
- **Search sheet.** Tapping bottom search "animates into a search field above the keyboard". Results sit above the field, within thumb reach.
- **Round Back button.** The standard Back control is a circular glass button with the chevron only, no "Back" text or parent title.
- **Centered title.** Pushed screens show a centered inline title between the leading and trailing controls (Sounds & Haptics). Roots keep a large title (Settings).
- **Trailing action capsule.** Icon actions share one capsule on the trailing side; at most one tinted primary action, and text actions stay separate. Toolbars without a bottom bar put search there as a button.
- **iPad and Mac.** Search is a field at the trailing end of the top toolbar.

## Decision

- Below the `md` breakpoint (768 px):
  - Home has a floating search bar at the bottom, inside the safe area, in `material-translucent`. The top search field is hidden.
  - The command palette is a sheet at the bottom with the field last, kept above the on-screen keyboard. iOS Safari overlays the keyboard, so the palette reads the `visualViewport` inset; browsers that honor `interactive-widget=resizes-content` resize the page instead. The viewport also sets `viewport-fit=cover` for safe-area insets.
  - Stack screens have a sticky bar: a 44 px round Back link (named "Back to <parent>"), the title centered as the screen's `h1`, and a trailing capsule with a search button. A background fade keeps the bar legible over scrolled content.
- From `md` up, the header stays a desktop toolbar: Up link with the parent's name, large title, and a search field with the shortcut on the trailing side. The palette stays a dialog near the top.
- `cn` registers the iOS text style tokens as font sizes (`src/lib/utils.ts`, mapped from the `cn` import in `tsconfig.app.json`), so a text color next to a token no longer drops the token.

## Not in this decision

Tab bars (no app has sections yet), a collapsing large title on scroll, Liquid Glass and inset grouped lists.
