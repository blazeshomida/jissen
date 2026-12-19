import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { type Command as PaletteCommand, buildCommands, filterCommands } from "./commands";
import { layoutHome } from "./dock";
import { addShortcut, moveShortcut, removeShortcut } from "./homeShortcuts";
import { takeReturnFocus, usePaletteControls } from "./paletteControls";
import { apps, dockStore, findApp, homeShortcutsStore } from "./registry";
import { useDockLimit } from "./useDockLimit";
import { usePersistedStore } from "./usePersistedStore";

declare module "react" {
  interface CSSProperties {
    /** The visible viewport, for the phone sheet; see useVisibleViewport. */
    "--viewport-top"?: string;
    "--viewport-height"?: string;
  }
}

const groups = ["Apps", "Home", "Dock"] as const;

/** Section headers with a hairline under them, like iOS search results. */
const sectionHeader =
  "**:[[cmdk-group-heading]]:mb-1 **:[[cmdk-group-heading]]:border-b **:[[cmdk-group-heading]]:border-border **:[[cmdk-group-heading]]:text-subheadline **:[[cmdk-group-heading]]:font-semibold";

/**
 * The part of the page the person can see. iOS Safari draws the keyboard over
 * the page and may scroll the page to show the focused field, so a sheet pinned
 * to the layout viewport would run under the keyboard or off the top. The phone
 * sheet follows the visible viewport instead.
 *
 * iOS also scrolls things that shouldn't scroll while it brings up the keyboard
 * (the page, even with scrolling locked, and the sheet's own overflow-hidden
 * boxes), and it doesn't always send a resize when the keyboard finishes
 * opening. So while the sheet is open this puts any such scroll back at once,
 * and re-measures every frame for a second after focus moves.
 */
function useVisibleViewport(active: boolean) {
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const viewport = globalThis.visualViewport;
    if (!active || !viewport) {
      return () => {};
    }
    let frame = 0;
    let settleUntil = 0;
    function update() {
      if (!viewport) {
        return;
      }
      const top = viewport.offsetTop;
      const { height } = viewport;
      setBox((old) => (old?.top === top && old.height === height ? old : { top, height }));
    }
    function settle() {
      update();
      if (performance.now() < settleUntil) {
        frame = requestAnimationFrame(settle);
      }
    }
    function watch() {
      settleUntil = performance.now() + 1000;
      cancelAnimationFrame(frame);
      settle();
    }
    function unscroll(event: Event) {
      const target = event.target;
      if (target === document) {
        if (window.scrollY !== 0) {
          window.scrollTo(0, 0);
        }
        update();
      } else if (
        target instanceof Element &&
        target.closest("[role=dialog]") &&
        !target.closest("[cmdk-list]") &&
        target.scrollTop !== 0
      ) {
        target.scrollTop = 0;
      }
    }
    watch();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    document.addEventListener("focusin", watch);
    document.addEventListener("scroll", unscroll, { capture: true });
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.removeEventListener("focusin", watch);
      document.removeEventListener("scroll", unscroll, { capture: true });
      setBox(null);
    };
  }, [active]);
  return box;
}

/**
 * Makes the app behind the palette inert while it is open: no focus, clicks or
 * find-in-page reach it, and screen readers skip it. Base UI already hides it
 * with aria-hidden and locks scrolling, but Tab could still leave the palette.
 * The palette renders in a portal outside #root, so it stays interactive.
 */
function useInertApp(active: boolean) {
  useEffect(() => {
    const app = document.getElementById("root");
    if (!active || app === null) {
      return () => {};
    }
    app.inert = true;
    return () => {
      app.inert = false;
    };
  }, [active]);
}

export function CommandPalette() {
  const { palette } = useSearch({ from: "__root__" });
  const { closePalette } = usePaletteControls();
  const navigatedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const viewport = useVisibleViewport(palette === true);
  useInertApp(palette === true);

  return (
    <Dialog
      open={palette === true}
      onOpenChange={(open) => {
        if (!open) {
          closePalette();
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        initialFocus={inputRef}
        finalFocus={() => {
          if (navigatedRef.current) {
            navigatedRef.current = false;
            return false;
          }
          return takeReturnFocus() ?? true;
        }}
        style={
          viewport
            ? { "--viewport-top": `${viewport.top}px`, "--viewport-height": `${viewport.height}px` }
            : undefined
        }
        // Larger screens: a translucent dialog in the center, at a fixed height so
        // it doesn't jump as results filter. Phones: a full-screen sheet on the
        // page background (black in dark mode), filling only the visible viewport.
        // A flex column, so the results list is the only thing that scrolls.
        className="flex h-96 flex-col overflow-hidden rounded-[2rem] p-0 max-md:top-[var(--viewport-top,0px)] max-md:left-0 max-md:h-[var(--viewport-height,100dvh)] max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:bg-background max-md:shadow-none max-md:ring-0 md:material-translucent md:max-w-xl max-md:data-open:zoom-in-100"
      >
        <DialogTitle className="sr-only">Search apps and commands</DialogTitle>
        <PaletteContent
          inputRef={inputRef}
          onNavigate={() => {
            navigatedRef.current = true;
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

/**
 * Keeps touch scrolling inside the results list. With the keyboard up, iOS
 * Safari lets a drag pan the whole page under the sheet (the page's scroll
 * indicator shows and the list doesn't move), and it chains a drag past the
 * list's ends to the page. So a drag outside the list, or past its ends, does
 * nothing; a drag inside it scrolls it.
 */
function useTouchScrollOnlyIn(list: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let startY = 0;
    function onTouchStart(event: TouchEvent) {
      startY = event.touches[0]?.clientY ?? 0;
    }
    function onTouchMove(event: TouchEvent) {
      const element = list.current;
      const y = event.touches[0]?.clientY ?? startY;
      const inside =
        element !== null && event.target instanceof Node && element.contains(event.target);
      if (!inside) {
        event.preventDefault();
        return;
      }
      const dragsDown = y > startY;
      const atTop = element.scrollTop <= 0;
      const atBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
      if ((dragsDown && atTop) || (!dragsDown && atBottom)) {
        event.preventDefault();
      }
    }
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
    };
  }, [list]);
}

function PaletteContent({
  inputRef,
  onNavigate,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onNavigate: () => void;
}) {
  const navigate = useNavigate();
  const router = useRouter();
  const shortcuts = usePersistedStore(homeShortcutsStore);
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  useTouchScrollOnlyIn(listRef);

  // Filtering stays in plain TypeScript (word-prefix matching, shared with tests),
  // so cmdk only renders and handles keyboard selection.
  const dock = usePersistedStore(dockStore);
  const dockLimit = useDockLimit();
  const results = filterCommands(buildCommands(apps, shortcuts, dock, dockLimit), query);
  // Once there is a query, the best match leads as the top hit, like Spotlight.
  const topHit = query.trim() === "" ? undefined : results[0];
  const rest = results.filter((command) => command !== topHit);

  function run(command: PaletteCommand) {
    const { action } = command;
    switch (action.kind) {
      case "open": {
        const app = findApp(action.appId);
        if (app) {
          // Opening the app already on screen just closes the palette, so focus
          // returns to where it was; a new screen focuses its own heading.
          if (router.state.location.pathname !== app.to) {
            onNavigate();
          }
          void navigate({ to: app.to, replace: true });
        }
        return;
      }
      case "add":
        homeShortcutsStore.set(addShortcut(shortcuts, action.appId));
        dockStore.set(removeShortcut(dock, action.appId));
        return;
      case "remove":
        homeShortcutsStore.set(removeShortcut(shortcuts, action.appId));
        return;
      case "move":
        homeShortcutsStore.set(moveShortcut(shortcuts, action.appId, action.offset));
        return;
      // An app moves between the Home grid and the dock, never sits in both.
      case "dock": {
        // Apps past this screen's limit show in the grid; keep them there.
        const { grid } = layoutHome(shortcuts, dock, dockLimit);
        dockStore.set(addShortcut(dock.slice(0, dockLimit), action.appId));
        homeShortcutsStore.set(removeShortcut(grid, action.appId));
        return;
      }
      case "undock":
        dockStore.set(removeShortcut(dock, action.appId));
        homeShortcutsStore.set(addShortcut(shortcuts, action.appId));
        return;
      case "moveInDock":
        dockStore.set(moveShortcut(dock, action.appId, action.offset));
        return;
    }
  }

  return (
    <Command
      label="Search apps and commands"
      shouldFilter={false}
      loop
      // Phones put the field at the top, like Spotlight. The close button lands
      // exactly where the header's search button was (22px top padding centers
      // the 44px button on the 48px field), so search and close share one spot.
      // The list ends at the last result: no padding past it, no bounce.
      className="min-h-0 flex-1 bg-transparent max-md:rounded-none max-md:px-4 max-md:pt-[22px] max-md:pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <CommandInput
            ref={inputRef}
            placeholder="Search apps and commands"
            value={query}
            onValueChange={setQuery}
          />
        </div>
        <DialogClose
          render={
            <Button
              variant="secondary"
              size="icon-lg"
              className="size-11 shrink-0 rounded-full md:hidden"
              aria-label="Close search"
            />
          }
        >
          <X aria-hidden="true" className="size-5" />
        </DialogClose>
      </div>
      <CommandList
        ref={listRef}
        aria-label="Results"
        className="max-h-none min-h-0 flex-1 overscroll-none"
      >
        <CommandEmpty>No results</CommandEmpty>
        {topHit ? (
          <CommandGroup heading="Top hit" className="**:[[cmdk-group-heading]]:sr-only">
            <TopHit command={topHit} onSelect={() => run(topHit)} />
          </CommandGroup>
        ) : null}
        {groups.map((group) => {
          const items = rest.filter((command) => command.group === group);
          if (items.length === 0) {
            return null;
          }
          return (
            <CommandGroup key={group} heading={group} className={sectionHeader}>
              {items.map((command) => {
                const app = findApp(command.action.appId);
                return (
                  <CommandItem key={command.id} value={command.id} onSelect={() => run(command)}>
                    {app && command.group === "Apps" ? <app.icon aria-hidden="true" /> : null}
                    {command.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          );
        })}
      </CommandList>
    </Command>
  );
}

/** The best match, as a larger row with the app's icon and what it does. */
function TopHit({ command, onSelect }: { command: PaletteCommand; onSelect: () => void }) {
  const app = findApp(command.action.appId);
  return (
    <CommandItem value={command.id} onSelect={onSelect} className="min-h-16 gap-3 rounded-[1.5rem]">
      {app ? (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
          <app.icon aria-hidden="true" className="size-5" />
        </span>
      ) : null}
      <span className="grid min-w-0">
        <span className="truncate text-headline">{command.label}</span>
        <span className="text-subheadline font-normal text-muted-foreground">
          {command.group === "Apps" ? "App" : "Home Screen"}
        </span>
      </span>
    </CommandItem>
  );
}
