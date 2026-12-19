import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { type AppId } from "@/shell/appCatalog";
import { findApp } from "@/shell/registry";
import { ScreenHeader } from "@/shell/ScreenHeader";

/**
 * A mock app with nothing in it yet. It gives Home, search and the dock more
 * than two apps to lay out while the real apps are built.
 */
export function PlaceholderApp({ appId }: { appId: AppId }) {
  const app = findApp(appId);
  if (!app) {
    return null;
  }
  return (
    <main className="mx-auto grid max-w-2xl gap-6 p-4 sm:p-8">
      <ScreenHeader title={app.label} up={{ label: "Home", to: "/" }} />
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <app.icon aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Nothing in {app.label} yet</EmptyTitle>
          <EmptyDescription>{app.description}. This is a mock app for now.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </main>
  );
}
