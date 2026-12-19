import { Link, Outlet, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Toaster } from "@/components/ui/toast";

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
    <Toaster>
      <ThemeController />
      <Outlet />
      <CommandPalette />
    </Toaster>
  );
}

function ScreenMessage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-svh max-w-xl content-center p-4 sm:p-8">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>
            <h1 className="text-large-title">{title}</h1>
          </EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          {children}
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Go to Home
          </Link>
        </EmptyContent>
      </Empty>
    </main>
  );
}

export function NotFound() {
  return <ScreenMessage title="Page not found" description="This page doesn't exist." />;
}

export function RootError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "An unexpected error occurred.";
  return (
    <ScreenMessage title="Something went wrong" description="This screen failed to load.">
      <Alert variant="destructive">
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    </ScreenMessage>
  );
}
