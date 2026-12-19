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
import { addShortcut, moveShortcut, removeShortcut } from "./homeShortcuts";
import { takeReturnFocus, usePaletteControls } from "./paletteControls";
import { apps, findApp, homeShortcutsStore } from "./registry";
import { usePersistedStore } from "./usePersistedStore";

declare module "react" {
  interface CSSProperties {
    /** The visible viewport, for the phone sheet; see useVisibleViewport. */
    "--viewport-top"?: string;
    "--viewport-height"?: string;
  }
}

const groups = ["Apps", "Home"] as const;

/** Section headers with a hairline under them, like iOS search results. */
const sectionHeader =
  "**:[[cmdk-group-heading]]:mb-1 **:[[cmdk-group-heading]]:border-b **:[[cmdk-group-heading]]:border-border **:[[cmdk-group-heading]]:text-subheadline **:[[cmdk-group-heading]]:font-semibold";

/**
 * The part of the page the person can see. iOS Safari draws the keyboard over
 * the page, so a sheet pinned to the layout viewport would run under the
 * keyboard. The phone sheet follows the visible viewport instead. It only
 * measures: it never scrolls the page or anything else to correct iOS.
 */
function useVisibleViewport(active: boolean) {
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const viewport = active ? globalThis.visualViewport : undefined;
    function update() {
      if (viewport) {
        setBox({ top: viewport.offsetTop, height: viewport.height });
      }
    }
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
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
        // From md it has the shadcn translucent menu surface: the same material,
        // ring and shadow, with fills and hairlines in foreground tints (as the
        // menu's highlighted items and separators are) so the blur shows through.
        // No open or close animation on phones: a scroll container created inside
        // an animating (transformed) layer is not always scrollable on iOS until
        // the next relayout.
        className="flex h-96 flex-col overflow-hidden rounded-[2rem] p-0 max-md:top-[var(--viewport-top,0px)] max-md:left-0 max-md:h-[var(--viewport-height,100dvh)] max-md:max-w-none max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:bg-background max-md:shadow-none max-md:ring-0 max-md:**:data-[slot=input-group]:material-translucent max-md:**:data-[slot=input-group]:ring-1 max-md:**:data-[slot=input-group]:ring-material-edge md:material-translucent md:max-w-xl md:shadow-lg md:**:data-[slot=command-separator]:bg-foreground/5 md:**:data-[slot=input-group]:bg-foreground/5! max-md:data-open:animate-none! max-md:data-closed:animate-none! md:**:data-[slot=command-item]:data-selected:bg-foreground/10! md:**:[[cmdk-group-heading]]:border-foreground/10"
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

  // Filtering stays in plain TypeScript (word-prefix matching, shared with tests),
  // so cmdk only renders and handles keyboard selection.
  const results = filterCommands(buildCommands(apps, shortcuts), query);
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
        return;
      case "remove":
        homeShortcutsStore.set(removeShortcut(shortcuts, action.appId));
        return;
      case "move":
        homeShortcutsStore.set(moveShortcut(shortcuts, action.appId, action.offset));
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
              variant="ghost"
              size="icon-lg"
              className="material-translucent relative size-11 shrink-0 rounded-full ring-1 ring-material-edge md:hidden"
              aria-label="Close search"
            />
          }
        >
          <X aria-hidden="true" className="size-5" />
        </DialogClose>
      </div>
      <CommandList aria-label="Results" className="max-h-none min-h-0 flex-1 overscroll-none">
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
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted md:bg-foreground/10">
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
