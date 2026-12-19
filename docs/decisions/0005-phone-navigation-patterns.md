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
  - Home has a small floating "Search" pill centered at the bottom, like the iOS Home Screen, inside the safe area, in `material-translucent`. It draws at 36px with a 44px hit area. The top search field is hidden.
  - Home shortcuts sit in four columns of 60pt icons, like the iOS Home Screen, with 24px side margins. From `md` the grid has five columns of 64px icons.
  - Home has a dock at the bottom, like the iOS dock, under the search pill. It's a fixed-width translucent panel that stays visible even when empty, with its apps centered: up to 4 on phones, 6 on tablets (from `md`) and 8 on desktops (from `lg`). If a smaller screen can't fit every docked app, the extra apps flow back to the start of the grid. An app is in the dock or the grid, never both. Search offers Add to Dock, Remove from Dock and Move left or right in Dock. Nested corners: 18px icon tiles inset by 12px give a 30px dock.
  - Long-press or right-click an app to edit Home, like iOS edit mode. Minus badges remove apps (from the dock they go back to the grid), taps don't open apps, and a Done button where the header's search button sits (or Escape) leaves edit mode. Dragging apps isn't supported yet.
  - Search opens as a full-screen translucent sheet, like Spotlight: the field is at the top with a round close button, and results scroll below it. With a query, the best match leads as a larger top hit, and sections have a header with a hairline. The sheet follows the visible viewport (`visualViewport`), because iOS Safari draws the keyboard over the page and can scroll the page to show the field. The sheet only measures the viewport: it never scrolls the page or blocks touches to correct iOS. It also opens with no animation on phones: iOS didn't treat the results as scrollable on first open while the sheet's zoom/fade animation ran (checked on Blaze's iPhone, 2026-12-19). The sheet is a flex column, so only the results list scrolls (with `overscroll-behavior: contain`). Nothing important sits just above the keyboard, where iOS floats its form toolbar. The page doesn't draw any keyboard controls of its own.
  - Stack screens have a sticky bar: a 44 px round Back link (named "Back to <parent>"), the title centered as the screen's `h1`, and a trailing capsule with a search button. A background fade keeps the bar legible over scrolled content.
- From `md` up, the header stays a desktop toolbar: Up link with the parent's name, large title, and a search field with the shortcut on the trailing side. The palette is a centered translucent dialog at a fixed height, so it doesn't jump while results filter.
- **Search field and nested corners.** The search field inside the palette is a 48px pill. The palette pads it by 8px, so its radius is 24 + 8 = 32px. Result rows share that inset and are 44px pills.
- **Focus on tap.** Any search entry point focuses the search field. iOS raises the keyboard only for a focus made during the tap, but the field mounts after the URL changes, so on touch screens a hidden stand-in field takes focus during the tap and hands it to the real field. The stand-in is removed as soon as the real field has focus, since two fields make iOS show previous and next arrows.
- `cn` registers the iOS text style tokens as font sizes (`src/lib/utils.ts`, mapped from the `cn` import in `tsconfig.app.json`), so a text color next to a token no longer drops the token.

## Checked against tab bars, sidebars and split views

Also reviewed: Tab bars, Tab views, Sidebars (updated June 8, 2026), Split views, Toolbars, Buttons and Context menus.

- **No tab bar in the shell or in Accounts yet.** A tab bar switches between an app's top-level sections and stays visible in each; it is "for navigation, not to provide actions". Home is a launcher and Accounts is one list with a detail screen, which is a stack, not sections. Accounts gets a tab bar only when it has two or more top-level areas people switch between (for example Accounts, Trades, Payouts). Panes inside one account (Overview, Positions, History) are a segmented control, since iOS has no tab view.
- **When tabs arrive:** bottom floating bar on phones with search as a separate trailing tab; at the top on iPad widths, with the option to turn into a sidebar; five or fewer tabs; never hide or disable tabs.
- **Desktop.** Apple says to consider a tab bar first and a sidebar when there are more areas than fit, with no more than two levels in a sidebar and a split view when the hierarchy is deeper. With two apps, the desktop keeps the toolbar. List-to-detail screens such as Accounts should become a split view at wide widths, with the selected row kept highlighted, and collapse back to the stack on phones.
- **Buttons.** Touch targets are at least 44 × 44 pt: the phone Back button and search button are 44 px. One or two prominent buttons per view.
- **Toolbars.** Standard Back chevron without a "Back" label on phones; at most three groups; one prominent action on the trailing side; titles under about 15 characters.
- **Context menus,** when added (for example on account rows), only repeat commands that are also in the main interface.

## Gaps

- Accounts has no split view on desktop yet.
- The desktop Up link is 32 px tall, under the 44 pt hit region Apple recommends for all input.
- No sidebar or tab bar component exists yet; shadcn `Sidebar` and `Tabs` are the starting points when needed.
- Large titles don't collapse into the inline title on scroll; phones use the inline title from the start.
- Token fields (search filters) and outline views (nested data such as positions by account) aren't used yet. The UIKit "Elevating your iPad app with a tab bar and sidebar" and "Building a desktop-class iPad app" articles could not be read (their pages need JavaScript).

## Not in this decision

Liquid Glass and inset grouped lists.
