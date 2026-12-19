import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useRef, useState } from "react";

import { type Command, buildCommands, filterCommands } from "./commands";
import { addShortcut, moveShortcut, removeShortcut } from "./homeShortcuts";
import { takeReturnFocus, usePaletteControls } from "./paletteControls";
import { apps, findApp, homeShortcutsStore } from "./registry";
import { usePersistedStore } from "./usePersistedStore";

export function CommandPalette() {
  const { palette } = useSearch({ from: "__root__" });
  const { closePalette } = usePaletteControls();
  const navigatedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog.Root
      open={palette === true}
      onOpenChange={(open) => {
        if (!open) {
          closePalette();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/40 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          initialFocus={inputRef}
          finalFocus={() => {
            if (navigatedRef.current) {
              navigatedRef.current = false;
              return false;
            }
            return takeReturnFocus() ?? true;
          }}
          className="fixed top-[12svh] left-1/2 grid w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none"
        >
          <Dialog.Title className="sr-only">Search apps and commands</Dialog.Title>
          <PaletteContent
            inputRef={inputRef}
            onNavigate={() => {
              navigatedRef.current = true;
            }}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// A type alias (not an interface) so it satisfies Base UI's indexed `Group` type.
type CommandGroup = {
  label: Command["group"];
  items: Command[];
};

function toGroups(list: readonly Command[]): CommandGroup[] {
  return (["Apps", "Home"] as const)
    .map((label) => ({ label, items: list.filter((command) => command.group === label) }))
    .filter((group) => group.items.length > 0);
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

  const commands = buildCommands(apps, shortcuts);
  const results = filterCommands(commands, query);

  function run(command: Command) {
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
    <Autocomplete.Root
      inline
      open
      autoHighlight="always"
      items={toGroups(commands)}
      filteredItems={toGroups(results)}
      itemToStringValue={(command: Command) => command.label}
      value={query}
      onValueChange={setQuery}
    >
      <div className="flex items-center gap-2 border-b px-3">
        <Search aria-hidden="true" className="size-4 text-muted-foreground" />
        <Autocomplete.Input
          ref={inputRef}
          aria-label="Search apps and commands"
          className="h-12 w-full bg-transparent outline-none placeholder:text-muted-foreground"
          placeholder="Search apps and commands"
        />
      </div>
      <Autocomplete.Empty className="p-3 text-subheadline text-muted-foreground empty:hidden">
        No results
      </Autocomplete.Empty>
      <Autocomplete.List aria-label="Results" className="max-h-80 overflow-y-auto p-2 empty:hidden">
        {(group: CommandGroup) => (
          <Autocomplete.Group key={group.label} items={group.items} className="pb-2">
            <Autocomplete.GroupLabel className="px-2 py-1 text-footnote font-medium text-muted-foreground">
              {group.label}
            </Autocomplete.GroupLabel>
            <Autocomplete.Collection>
              {(command: Command) => {
                const app = findApp(command.action.appId);
                return (
                  <Autocomplete.Item
                    key={command.id}
                    value={command}
                    onClick={() => run(command)}
                    className="flex cursor-default items-center gap-3 rounded-md px-2 py-2 data-highlighted:bg-muted"
                  >
                    {app && command.group === "Apps" ? (
                      <app.icon aria-hidden="true" className="size-4 text-muted-foreground" />
                    ) : null}
                    {command.label}
                  </Autocomplete.Item>
                );
              }}
            </Autocomplete.Collection>
          </Autocomplete.Group>
        )}
      </Autocomplete.List>
    </Autocomplete.Root>
  );
}
