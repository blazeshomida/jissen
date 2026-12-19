import { Link, Outlet, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { CommandPalette } from "./CommandPalette";
import { usePaletteControls } from "./paletteControls";
import { ThemeController } from "./ThemeController";

/** Moves focus to the new screen's main heading after client-side navigation. */
function useFocusHeadingOnNavigate() {
  const router = useRouter();
  useEffect(
    () =>
      router.subscribe("onResolved", (event) => {
        // Search-only changes (such as opening or closing the palette) keep focus where it is.
        if (!event.fromLocation || event.fromLocation.pathname === event.toLocation.pathname) {
          return;
        }
        const heading = document.querySelector<HTMLElement>("main h1");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }),
    [router],
  );
}

/** Cmd+K or Ctrl+K toggles the command palette from anywhere. */
function usePaletteShortcut() {
  const router = useRouter();
  const { openPalette, closePalette } = usePaletteControls();
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) || event.altKey) {
        return;
      }
      event.preventDefault();
      if (router.state.location.search.palette === true) {
        closePalette();
      } else {
        openPalette();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router, openPalette, closePalette]);
}

export function RootLayout() {
  useFocusHeadingOnNavigate();
  usePaletteShortcut();
  return (
    <>
      <ThemeController />
      <Outlet />
      <CommandPalette />
    </>
  );
}

export function ScreenMessage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-svh max-w-xl content-center gap-4 p-8">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <div className="text-muted-foreground">{children}</div>
      <Link className="w-fit underline underline-offset-4" to="/">
        Go to Home
      </Link>
    </main>
  );
}

export function NotFound() {
  return <ScreenMessage title="Page not found">This page doesn&apos;t exist.</ScreenMessage>;
}

export function RootError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "An unexpected error occurred.";
  return <ScreenMessage title="Something went wrong">{message}</ScreenMessage>;
}
