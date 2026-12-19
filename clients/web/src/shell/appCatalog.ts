/**
 * App identity shared across clients. Plain TypeScript: no router, DOM or icon
 * imports, so a future native client can reuse it. Web-only details (icons and
 * route checking) live in `registry.tsx`.
 */
import { createHomeShortcutsStore } from "./homeShortcuts";

export interface AppEntry {
  /** Stable identity, used in stored preferences. Never rename without a migration. */
  id: string;
  label: string;
  description: string;
  keywords: readonly string[];
  /** Entry path. Each client checks it against its own routes. */
  path: string;
}

export const appCatalog = [
  {
    id: "settings",
    label: "Settings",
    description: "Appearance and Home preferences",
    keywords: ["preferences", "theme", "appearance"],
    path: "/settings",
  },
] as const satisfies readonly AppEntry[];

export type AppId = (typeof appCatalog)[number]["id"];

export const defaultHomeShortcuts: readonly AppId[] = ["settings"];

export const homeShortcutsStore = createHomeShortcutsStore(
  appCatalog.map((app) => app.id),
  defaultHomeShortcuts,
);
