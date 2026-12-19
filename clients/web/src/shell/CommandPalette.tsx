import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { useRef, useState } from "react";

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

const groups = ["Apps", "Home"] as const;

export function CommandPalette() {
  const { palette } = useSearch({ from: "__root__" });
  const { closePalette } = usePaletteControls();
  const navigatedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
        className="material-translucent top-[12svh] translate-y-0 overflow-hidden p-0 sm:max-w-xl"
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
    <Command label="Search apps and commands" shouldFilter={false} loop className="bg-transparent">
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
