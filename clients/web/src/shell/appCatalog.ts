/**
 * App identity shared across clients. Plain TypeScript: no router, DOM or icon
 * imports, so a future native client can reuse it. Web-only details (icons and
 * route checking) live in `registry.tsx`.
 */
import { createHomeShortcutsStore, dockKey } from "./homeShortcuts";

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
    id: "accounts",
    label: "Accounts",
    description: "Prop and broker accounts",
    keywords: ["brokers", "prop", "balances", "funded"],
    path: "/accounts",
  },
  {
    id: "journal",
    label: "Journal",
    description: "Trade notes and reviews",
    keywords: ["notes", "review", "diary", "log"],
    path: "/journal",
  },
  {
    id: "strategies",
    label: "Strategies",
    description: "Playbooks and setups",
    keywords: ["playbook", "setups", "rules", "systems"],
    path: "/strategies",
  },
  {
    id: "research",
    label: "Research",
    description: "Backtests and studies",
    keywords: ["backtest", "studies", "analysis", "ideas"],
    path: "/research",
  },
  {
    id: "markets",
    label: "Markets",
    description: "Watchlists and charts",
    keywords: ["watchlist", "charts", "quotes", "futures"],
    path: "/markets",
  },
  {
    id: "risk",
    label: "Risk",
    description: "Drawdown limits and exposure",
    keywords: ["drawdown", "limits", "exposure", "rules"],
    path: "/risk",
  },
  {
    id: "calendar",
    label: "Calendar",
    description: "Economic events and sessions",
    keywords: ["events", "news", "sessions", "schedule"],
    path: "/calendar",
  },
  {
    id: "payouts",
    label: "Payouts",
    description: "Prop firm payouts and fees",
    keywords: ["withdrawals", "fees", "income", "prop"],
    path: "/payouts",
  },
  {
    id: "reports",
    label: "Reports",
    description: "Performance and tax reports",
    keywords: ["performance", "tax", "statistics", "export"],
    path: "/reports",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Appearance and Home preferences",
    keywords: ["preferences", "theme", "appearance"],
    path: "/settings",
  },
] as const satisfies readonly AppEntry[];

export type AppId = (typeof appCatalog)[number]["id"];

export const defaultHomeShortcuts: readonly AppId[] = [
  "accounts",
  "strategies",
  "research",
  "payouts",
  "reports",
  "settings",
];

/** Apps in the dock by default: the ones a trader opens all day. */
export const defaultDock: readonly AppId[] = ["markets", "journal", "risk", "calendar"];

export const homeShortcutsStore = createHomeShortcutsStore(
  appCatalog.map((app) => app.id),
  defaultHomeShortcuts,
);

export const dockStore = createHomeShortcutsStore(
  appCatalog.map((app) => app.id),
  defaultDock,
  dockKey,
);
