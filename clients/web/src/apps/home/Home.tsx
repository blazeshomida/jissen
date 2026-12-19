import { Link } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { removeShortcut } from "@/shell/homeShortcuts";
import { type AppDefinition, findApp, homeShortcutsStore } from "@/shell/registry";
import { SearchButton } from "@/shell/SearchButton";
import { usePersistedStore } from "@/shell/usePersistedStore";

const longPressMs = 500;

export function Home() {
  const storedShortcuts = usePersistedStore(homeShortcutsStore);
  const shortcuts = storedShortcuts.map(findApp).filter((app) => app !== undefined);
  const [editing, setEditing] = useState(false);

  // Escape leaves edit mode, like Done.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEditing(false);
      }
    }
    if (editing) {
      window.addEventListener("keydown", onKeyDown);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editing]);

  return (
    <main className="mx-auto grid min-h-svh max-w-3xl content-start gap-8 p-8 pt-[max(1rem,env(safe-area-inset-top))] pb-36 max-md:px-6 md:pt-[15svh]">
      <header className="grid gap-1">
        <h1 className="text-large-title">Jissen</h1>
        <p className="text-muted-foreground">The operating system for your trading business.</p>
      </header>
      <SearchButton variant="field" className="w-full max-w-md max-md:hidden" />
      {editing ? (
        // Where the header's search button sits on other screens.
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Done"
          onClick={() => setEditing(false)}
          className="material-translucent fixed top-[max(1.5rem,env(safe-area-inset-top))] right-4 z-20 size-11 rounded-full ring-1 ring-material-edge"
        >
          <Check aria-hidden="true" className="size-5" />
        </Button>
      ) : null}
      {shortcuts.length > 0 ? (
        <nav aria-label="Home shortcuts">
          {/* Phones use the iOS home screen grid: four columns of 60pt icons. */}
          <ul className="grid grid-cols-4 gap-x-4 gap-y-6 md:grid-cols-5 md:gap-6">
            {shortcuts.map((app) => (
              <li key={app.id}>
                <AppTile
                  app={app}
                  editing={editing}
                  onLongPress={() => setEditing(true)}
                  onRemove={() => {
                    homeShortcutsStore.set(removeShortcut(storedShortcuts, app.id));
                  }}
                />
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
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] *:pointer-events-auto md:hidden">
        <SearchButton variant="pill" />
      </div>
    </main>
  );
}

/**
 * An app icon on Home. Long-press (or right-click) enters edit mode, like the
 * iOS Home Screen; in edit mode a minus badge removes it and taps don't open it.
 */
function AppTile({
  app,
  editing,
  onLongPress,
  onRemove,
}: {
  app: AppDefinition;
  editing: boolean;
  onLongPress: () => void;
  onRemove: () => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pressed = useRef(false);

  function cancel() {
    clearTimeout(timer.current);
  }

  return (
    <div className="relative">
      <Link
        to={app.to}
        draggable={false}
        onPointerDown={() => {
          pressed.current = false;
          cancel();
          timer.current = setTimeout(() => {
            pressed.current = true;
            onLongPress();
          }, longPressMs);
        }}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(event) => {
          event.preventDefault();
          onLongPress();
        }}
        onClick={(event) => {
          // The click that ends a long press, and any tap while editing, stays put.
          if (editing || pressed.current) {
            event.preventDefault();
            pressed.current = false;
          }
        }}
        className="group grid justify-items-center gap-2 rounded-xl p-1 text-center text-footnote outline-none select-none [-webkit-touch-callout:none] focus-visible:ring-3 focus-visible:ring-ring/50 md:p-2"
      >
        <span className="grid size-15 place-items-center rounded-2xl bg-card shadow-xs ring-1 ring-material-edge transition-colors group-hover:bg-muted md:size-16">
          <app.icon aria-hidden="true" className="size-7" />
        </span>
        <span className="w-full truncate">{app.label}</span>
      </Link>
      {editing ? (
        <button
          type="button"
          aria-label={`Remove ${app.label} from Home`}
          onClick={onRemove}
          className="absolute -top-1 -left-1 grid size-6 place-items-center rounded-full bg-muted text-foreground shadow-sm ring-1 ring-material-edge outline-none after:absolute after:-inset-2.5 after:content-[''] focus-visible:ring-3 focus-visible:ring-ring/50 md:top-0 md:left-0"
        >
          <Minus aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
