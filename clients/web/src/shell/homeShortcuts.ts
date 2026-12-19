import { createPersistedStore } from "./persistedStore";

export const homeShortcutsKey = "jissen.home.v1";

interface StoredHomeShortcuts {
  version: 1;
  shortcuts: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Narrow stored Home shortcuts. Unknown or duplicate ids are dropped; anything
 * that is not a version 1 record falls back to the defaults.
 */
export function parseHomeShortcuts(
  raw: unknown,
  knownIds: readonly string[],
  defaults: readonly string[],
): string[] {
  if (!isRecord(raw) || raw["version"] !== 1 || !Array.isArray(raw["shortcuts"])) {
    return [...defaults];
  }
  const known = new Set(knownIds);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of raw["shortcuts"]) {
    if (typeof id === "string" && known.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export const dockKey = "jissen.dock.v1";

/** Persists an ordered list of app ids: the Home grid, or the dock. */
export function createHomeShortcutsStore(
  knownIds: readonly string[],
  defaults: readonly string[],
  key: string = homeShortcutsKey,
) {
  return createPersistedStore<string[]>({
    key,
    parse: (raw) => parseHomeShortcuts(raw, knownIds, defaults),
    serialize: (shortcuts): StoredHomeShortcuts => ({ version: 1, shortcuts }),
  });
}

export function addShortcut(shortcuts: readonly string[], id: string): string[] {
  return shortcuts.includes(id) ? [...shortcuts] : [...shortcuts, id];
}

export function removeShortcut(shortcuts: readonly string[], id: string): string[] {
  return shortcuts.filter((existing) => existing !== id);
}

export function moveShortcut(shortcuts: readonly string[], id: string, offset: -1 | 1): string[] {
  const from = shortcuts.indexOf(id);
  const to = from + offset;
  if (from === -1 || to < 0 || to >= shortcuts.length) {
    return [...shortcuts];
  }
  const next = [...shortcuts];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) {
    next.splice(to, 0, moved);
  }
  return next;
}
