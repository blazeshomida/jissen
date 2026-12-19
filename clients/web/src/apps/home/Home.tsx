import { Link } from "@tanstack/react-router";

import { findApp, homeShortcutsStore } from "@/shell/registry";
import { usePersistedStore } from "@/shell/usePersistedStore";

export function Home() {
  const shortcuts = usePersistedStore(homeShortcutsStore)
    .map(findApp)
    .filter((app) => app !== undefined);

  return (
    <main className="mx-auto grid min-h-svh max-w-3xl content-start gap-8 p-8 pt-[15svh]">
      <header className="grid gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Jissen</h1>
        <p className="text-muted-foreground">The operating system for your trading business.</p>
      </header>
      {shortcuts.length > 0 ? (
        <nav aria-label="Home shortcuts">
          <ul className="grid grid-cols-3 gap-6 sm:grid-cols-5">
            {shortcuts.map((app) => (
              <li key={app.id}>
                <Link
                  to={app.to}
                  className="group grid justify-items-center gap-2 rounded-xl p-2 text-center text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="grid size-16 place-items-center rounded-2xl border bg-card shadow-xs transition-colors group-hover:bg-muted">
                    <app.icon aria-hidden="true" className="size-7" />
                  </span>
                  {app.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : (
        <p className="text-muted-foreground">No shortcuts on Home yet.</p>
      )}
    </main>
  );
}
