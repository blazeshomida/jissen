import { createRootRoute, createRoute, createRouter, notFound } from "@tanstack/react-router";

import { AccountDetail, AccountNotFound } from "@/apps/accounts/AccountDetail";
import { AccountsLayout, AccountsList } from "@/apps/accounts/Accounts";
import { Home } from "@/apps/home/Home";
import { PlaceholderApp } from "@/apps/placeholder/PlaceholderApp";
import { Settings } from "@/apps/settings/Settings";
import { findAccount } from "@/mocks/accounts";
import { type AppId } from "@/shell/appCatalog";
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

const accountsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "accounts",
  component: AccountsLayout,
});

const accountsIndexRoute = createRoute({
  getParentRoute: () => accountsRoute,
  path: "/",
  component: AccountsList,
});

const accountDetailRoute = createRoute({
  getParentRoute: () => accountsRoute,
  path: "$accountId",
  loader: ({ params }) => {
    const account = findAccount(params.accountId);
    if (!account) {
      throw notFound();
    }
    return account;
  },
  component: function AccountDetailScreen() {
    return <AccountDetail account={accountDetailRoute.useLoaderData()} />;
  },
  notFoundComponent: AccountNotFound,
});

/** Mock apps with empty pages, until each is built. */
function placeholderRoute<const TPath extends AppId>(path: TPath) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    component: function PlaceholderScreen() {
      return <PlaceholderApp appId={path} />;
    },
  });
}

export const routeTree = rootRoute.addChildren([
  homeRoute,
  settingsRoute,
  placeholderRoute("journal"),
  placeholderRoute("strategies"),
  placeholderRoute("research"),
  placeholderRoute("markets"),
  placeholderRoute("risk"),
  placeholderRoute("calendar"),
  placeholderRoute("payouts"),
  placeholderRoute("reports"),
  accountsRoute.addChildren([accountsIndexRoute, accountDetailRoute]),
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
