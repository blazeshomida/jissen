import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Kbd } from "@/components/ui/kbd";
import { usePaletteControls } from "@/shell/paletteControls";
import { findApp, homeShortcutsStore } from "@/shell/registry";
import { usePersistedStore } from "@/shell/usePersistedStore";

function shortcutHint() {
  const platform = globalThis.navigator?.userAgent ?? "";
  return /Mac|iPhone|iPad/.test(platform) ? "⌘K" : "Ctrl K";
}

export function Home() {
  const { openPalette } = usePaletteControls();
  const shortcuts = usePersistedStore(homeShortcutsStore)
    .map(findApp)
    .filter((app) => app !== undefined);

  return (
    <main className="mx-auto grid min-h-svh max-w-3xl content-start gap-8 p-8 pt-[15svh]">
      <header className="grid gap-1">
        <h1 className="text-large-title">Jissen</h1>
        <p className="text-muted-foreground">The operating system for your trading business.</p>
      </header>
      <Button
        variant="outline"
        size="lg"
        onClick={openPalette}
        className="w-full max-w-md justify-start text-muted-foreground"
      >
        <Search data-icon="inline-start" aria-hidden="true" />
        <span className="flex-1 text-left">Search apps</span>
        <Kbd>{shortcutHint()}</Kbd>
      </Button>
      {shortcuts.length > 0 ? (
        <nav aria-label="Home shortcuts">
          <ul className="grid grid-cols-3 gap-6 sm:grid-cols-5">
            {shortcuts.map((app) => (
              <li key={app.id}>
                <Link
                  to={app.to}
                  className="group grid justify-items-center gap-2 rounded-xl p-2 text-center text-footnote outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No shortcuts on Home yet.</EmptyTitle>
            <EmptyDescription>Search for an app and add it to Home.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </main>
  );
}
