import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

import {
  Banknote,
  CalendarDays,
  ChartCandlestick,
  FileChartColumn,
  FlaskConical,
  NotebookPen,
  Settings,
  ShieldCheck,
  Target,
  Wallet,
} from "lucide-react";

import { type AppEntry, type AppId, appCatalog } from "./appCatalog";

export { defaultDock, defaultHomeShortcuts, dockStore, homeShortcutsStore } from "./appCatalog";

type RoutePath = NonNullable<LinkProps["to"]>;

/** A catalog entry with web-only details: its icon and a route-checked entry path. */
export interface AppDefinition extends AppEntry {
  icon: LucideIcon;
  to: RoutePath;
}

const icons: Record<AppId, LucideIcon> = {
  accounts: Wallet,
  journal: NotebookPen,
  strategies: Target,
  research: FlaskConical,
  markets: ChartCandlestick,
  risk: ShieldCheck,
  calendar: CalendarDays,
  payouts: Banknote,
  reports: FileChartColumn,
  settings: Settings,
};

export const apps: readonly AppDefinition[] = appCatalog.map((app) => ({
  id: app.id,
  label: app.label,
  description: app.description,
  keywords: app.keywords,
  path: app.path,
  icon: icons[app.id],
  // Fails to compile if a catalog path is not a route in `router.tsx`.
  to: app.path satisfies RoutePath,
}));

export function findApp(id: string): AppDefinition | undefined {
  return apps.find((app) => app.id === id);
}
