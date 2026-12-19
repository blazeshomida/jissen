import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

import { Settings } from "lucide-react";

import { createHomeShortcutsStore } from "./homeShortcuts";

export interface AppDefinition {
  /** Stable identity, used in stored preferences. Never rename without a migration. */
  id: string;
  label: string;
  description: string;
  keywords: readonly string[];
  icon: LucideIcon;
  /** Entry route. The registry points at routes; `router.tsx` defines them. */
  to: NonNullable<LinkProps["to"]>;
}

export const apps = [
  {
    id: "settings",
    label: "Settings",
    description: "Appearance and Home preferences",
    keywords: ["preferences", "theme", "appearance"],
    icon: Settings,
    to: "/settings",
  },
] as const satisfies readonly AppDefinition[];

export type AppId = (typeof apps)[number]["id"];

export const defaultHomeShortcuts: readonly AppId[] = ["settings"];

export function findApp(id: string): AppDefinition | undefined {
  return apps.find((app) => app.id === id);
}

export const homeShortcutsStore = createHomeShortcutsStore(
  apps.map((app) => app.id),
  defaultHomeShortcuts,
);
