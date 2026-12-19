import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";

import { Home } from "@/apps/home/Home";
import { Settings } from "@/apps/settings/Settings";
import { validatePaletteSearch } from "@/shell/paletteControls";
import { NotFound, RootError, RootLayout } from "@/shell/RootLayout";

const rootRoute = createRootRoute({
  validateSearch: validatePaletteSearch,
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Home,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "settings",
  component: Settings,
});

export const routeTree = rootRoute.addChildren([homeRoute, settingsRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
