import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { type Command as PaletteCommand, buildCommands, filterCommands } from "./commands";
import { addShortcut, moveShortcut, removeShortcut } from "./homeShortcuts";
import { takeReturnFocus, usePaletteControls } from "./paletteControls";
import { apps, findApp, homeShortcutsStore } from "./registry";
import { usePersistedStore } from "./usePersistedStore";

declare module "react" {
  interface CSSProperties {
    /** Set on the palette for its phone sheet position; see useKeyboardInset. */
    "--keyboard-inset"?: string;
  }
}

const groups = ["Apps", "Home"] as const;

/**
 * How far the on-screen keyboard covers the bottom of the layout viewport, so the
 * phone sheet can sit just above it. iOS Safari overlays the keyboard instead of
 * resizing the page; browsers that honor `interactive-widget=resizes-content`
 * report 0 here.
 */
function useKeyboardInset(active: boolean) {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const viewport = active ? globalThis.visualViewport : undefined;
    function update() {
      if (viewport) {
        setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));
      }
    }
    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      setInset(0);
    };
  }, [active]);
  return inset;
}

export function CommandPalette() {
  const { palette } = useSearch({ from: "__root__" });
  const { closePalette } = usePaletteControls();
  const navigatedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const keyboardInset = useKeyboardInset(palette === true);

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
        style={{ "--keyboard-inset": `${keyboardInset}px` }}
        // Phones: a sheet at the bottom with the field last, above the keyboard,
        // like iOS search. Larger screens: a dialog near the top.
        className="material-translucent top-auto bottom-[calc(var(--keyboard-inset)+max(0.75rem,env(safe-area-inset-bottom)))] max-h-[min(32rem,calc(100svh-var(--keyboard-inset)-6rem))] translate-y-0 overflow-hidden p-0 sm:max-w-xl md:top-[12svh] md:bottom-auto md:max-h-none data-open:slide-in-from-bottom-4 md:data-open:slide-in-from-bottom-0"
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
      className="bg-transparent max-md:flex-col-reverse"
    >
      <CommandInput
        ref={inputRef}
        placeholder="Search apps and commands"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList aria-label="Results">
        <CommandEmpty>No results</CommandEmpty>
        {groups.map((group) => {
          const items = results.filter((command) => command.group === group);
          if (items.length === 0) {
            return null;
          }
          return (
            <CommandGroup key={group} heading={group}>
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
