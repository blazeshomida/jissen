import { cn } from "cn";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

import { usePaletteControls } from "./paletteControls";

function shortcutHint() {
  const platform = globalThis.navigator?.userAgent ?? "";
  return /Mac|iPhone|iPad/.test(platform) ? "⌘K" : "Ctrl K";
}

/**
 * Opens the command palette. `field` looks like a search field (Home, and the
 * trailing end of the desktop header); `pill` is the small floating phone search pill, like the iOS Home Screen;
 * `icon` is a round button for the phone header's action capsule.
 */
export function SearchButton({
  variant,
  className,
}: {
  variant: "field" | "pill" | "icon";
  className?: string;
}) {
  const { openPalette } = usePaletteControls();

  if (variant === "icon") {
    return (
      <Button
        variant="ghost"
        size="icon-lg"
        onClick={openPalette}
        aria-label="Search apps"
        className={cn("size-11 rounded-full", className)}
      >
        <Search aria-hidden="true" className="size-5" />
      </Button>
    );
  }

  if (variant === "pill") {
    return (
      <Button
        variant="ghost"
        onClick={openPalette}
        aria-label="Search apps"
        // A 36px pill with a 44px hit area (the ::after), the HIG minimum.
        className={cn(
          "material-translucent relative h-9 gap-1.5 rounded-full px-4 text-callout text-muted-foreground shadow-lg ring-1 ring-material-edge after:absolute after:-inset-1 after:content-[''] hover:bg-transparent",
          className,
        )}
      >
        <Search aria-hidden="true" className="size-4" />
        Search
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="lg"
      onClick={openPalette}
      // The translucent menu material, like the pill and the palette.
      className={cn(
        "material-translucent relative justify-start text-muted-foreground shadow-lg ring-1 ring-material-edge hover:bg-transparent hover:text-foreground",
        className,
      )}
    >
      <Search data-icon="inline-start" aria-hidden="true" />
      <span className="flex-1 text-left">Search apps</span>
      <Kbd>{shortcutHint()}</Kbd>
    </Button>
  );
}
