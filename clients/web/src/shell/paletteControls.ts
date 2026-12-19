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

/**
 * iOS raises the keyboard only for a focus() made during the tap itself, but the
 * palette's input mounts after the URL changes. So on touch screens, focus a
 * hidden stand-in field now; the dialog then moves focus to the real input, and
 * iOS keeps the keyboard up when focus moves from one field to another.
 */
function holdKeyboardForPalette() {
  // Experiment: helper off, to test whether it breaks first-open scrolling.
  if (globalThis.matchMedia !== undefined) {
    return;
  }
  const standIn = document.createElement("input");
  standIn.setAttribute("aria-hidden", "true");
  standIn.tabIndex = -1;
  // At the top, where the sheet's field appears: iOS scrolls the page to keep a
  // focused field above the keyboard, and a stand-in at the bottom made it
  // scroll the page on first open, leaving the page (not the results) to take
  // touch drags until the keyboard closed. 16px or more, so iOS doesn't zoom.
  standIn.style.cssText =
    "position:fixed;top:22px;left:16px;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none";
  document.body.append(standIn);
  standIn.focus({ preventScroll: true });
  // Remove it as soon as the real field takes focus: while two fields exist,
  // iOS shows previous and next arrows above the keyboard.
  const remove = () => {
    document.removeEventListener("focusin", onFocusIn);
    standIn.remove();
  };
  const onFocusIn = (event: FocusEvent) => {
    if (event.target !== standIn) {
      remove();
    }
  };
  document.addEventListener("focusin", onFocusIn);
  setTimeout(remove, 1000);
}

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
    holdKeyboardForPalette();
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
