/**
 * The Home dock: a centered row of pinned apps at the bottom of Home, like the
 * iOS dock. Plain TypeScript with no router or DOM imports.
 *
 * An app is in the dock or in the Home grid, never both. How many apps the dock
 * shows depends on the screen width; apps past the limit flow back to the start
 * of the grid, so every pinned app stays visible somewhere.
 */

/** Most apps the dock holds on phones, tablets (from 48rem) and desktops (from 64rem). */
export const dockLimits = { phone: 4, tablet: 6, desktop: 8 } as const;

/** Splits Home's apps into the dock and the grid for a screen's dock limit. */
export function layoutHome(
  shortcuts: readonly string[],
  dock: readonly string[],
  limit: number,
): { dock: string[]; grid: string[] } {
  const docked = new Set(dock);
  return {
    dock: dock.slice(0, limit),
    grid: [...dock.slice(limit), ...shortcuts.filter((id) => !docked.has(id))],
  };
}
