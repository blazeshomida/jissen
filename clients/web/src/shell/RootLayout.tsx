import { Link, Outlet, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { ThemeController } from "./ThemeController";

/** Moves focus to the new screen's main heading after client-side navigation. */
function useFocusHeadingOnNavigate() {
  const router = useRouter();
  useEffect(
    () =>
      router.subscribe("onResolved", (event) => {
        if (!event.fromLocation || event.fromLocation.href === event.toLocation.href) {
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

export function RootLayout() {
  useFocusHeadingOnNavigate();
  return (
    <>
      <ThemeController />
      <Outlet />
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
