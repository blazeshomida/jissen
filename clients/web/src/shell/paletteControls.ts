import { useNavigate, useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Set on the history entry that opening the palette pushed. */
    jissenPalette?: true;
  }
}

export interface PaletteSearch {
  palette?: true;
}

export function validatePaletteSearch(search: Record<string, unknown>): PaletteSearch {
  return search["palette"] === true ? { palette: true } : {};
}

let returnFocus: HTMLElement | null = null;

/** The element to refocus when the palette closes without navigating. */
export function takeReturnFocus(): HTMLElement | null {
  const element = returnFocus;
  returnFocus = null;
  return element?.isConnected ? element : null;
}

/**
 * The palette lives in the URL (`?palette=true`) so browser Back closes it and a
 * link reopens it. Opening pushes a marked entry; closing pops that entry when
 * we pushed it, and otherwise replaces the URL.
 */
export function usePaletteControls() {
  const navigate = useNavigate();
  const router = useRouter();

  const openPalette = useCallback(() => {
    if (router.state.location.search.palette === true) {
      return;
    }
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, palette: true }),
      state: (previous) => ({ ...previous, jissenPalette: true }),
    });
  }, [navigate, router]);

  const closePalette = useCallback(() => {
    const { location } = router.state;
    if (location.search.palette !== true) {
      return;
    }
    if (location.state.jissenPalette) {
      router.history.back();
      return;
    }
    void navigate({
      to: ".",
      search: ({ palette: _palette, ...rest }) => rest,
      replace: true,
    });
  }, [navigate, router]);

  return { openPalette, closePalette };
}
