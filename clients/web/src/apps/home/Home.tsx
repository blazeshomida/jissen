import { Link } from "@tanstack/react-router";

import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { findApp, homeShortcutsStore } from "@/shell/registry";
import { SearchButton } from "@/shell/SearchButton";
import { usePersistedStore } from "@/shell/usePersistedStore";

export function Home() {
  const shortcuts = usePersistedStore(homeShortcutsStore)
    .map(findApp)
    .filter((app) => app !== undefined);

  return (
    <main className="mx-auto grid min-h-svh max-w-3xl content-start gap-8 p-8 pt-[15svh] max-md:px-6 max-md:pb-32">
      <header className="grid gap-1">
        <h1 className="text-large-title">Jissen</h1>
        <p className="text-muted-foreground">The operating system for your trading business.</p>
      </header>
      <SearchButton variant="field" className="w-full max-w-md max-md:hidden" />
      {shortcuts.length > 0 ? (
        <nav aria-label="Home shortcuts">
          {/* Phones use the iOS home screen grid: four columns of 60pt icons. */}
          <ul className="grid grid-cols-4 gap-x-4 gap-y-6 md:grid-cols-5 md:gap-6">
            {shortcuts.map((app) => (
              <li key={app.id}>
                <Link
                  to={app.to}
                  className="group grid justify-items-center gap-2 rounded-xl p-1 text-center text-footnote outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:p-2"
                >
                  <span className="grid size-15 place-items-center rounded-2xl border bg-card shadow-xs transition-colors group-hover:bg-muted md:size-16">
                    <app.icon aria-hidden="true" className="size-7" />
                  </span>
                  <span className="w-full truncate">{app.label}</span>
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
      {/* Phones search from a small pill at the bottom, like the iOS Home Screen. */}
      <div className="fixed inset-x-0 bottom-0 z-10 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
        <SearchButton variant="pill" />
      </div>
    </main>
  );
}
