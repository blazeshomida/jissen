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
 * trailing end of the desktop header); `bar` is the floating phone search bar;
 * `icon` is a round button for the phone header's action capsule.
 */
export function SearchButton({
  variant,
  className,
}: {
  variant: "field" | "bar" | "icon";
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

  return (
    <Button
      variant={variant === "bar" ? "ghost" : "outline"}
      size="lg"
      onClick={openPalette}
      className={cn(
        "justify-start text-muted-foreground",
        variant === "bar" &&
          "material-translucent h-12 rounded-full px-4 text-body shadow-lg ring-1 ring-foreground/5 hover:bg-transparent dark:ring-foreground/10",
        className,
      )}
    >
      <Search data-icon="inline-start" aria-hidden="true" />
      <span className="flex-1 text-left">Search apps</span>
      {variant === "field" ? <Kbd>{shortcutHint()}</Kbd> : null}
    </Button>
  );
}
