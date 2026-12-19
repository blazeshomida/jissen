import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { dockStore, homeShortcutsStore } from "@/shell/registry";
import { ScreenHeader } from "@/shell/ScreenHeader";
import { type ThemePreference, themePreferences, themeStore } from "@/shell/theme";
import { usePersistedStore } from "@/shell/usePersistedStore";

const themeLabels: Record<ThemePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

function isThemePreference(value: unknown): value is ThemePreference {
  return themePreferences.some((option) => option === value);
}

export function Settings() {
  const theme = usePersistedStore(themeStore);

  return (
    <main className="mx-auto grid max-w-2xl gap-6 p-4 sm:p-8">
      <ScreenHeader title="Settings" up={{ label: "Home", to: "/" }} />

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 id="appearance-settings">Appearance</h2>
          </CardTitle>
          <CardDescription>Match your system, or always use light or dark.</CardDescription>
        </CardHeader>
        <CardContent>
          <ToggleGroup
            aria-labelledby="appearance-settings"
            variant="outline"
            spacing={0}
            value={[theme]}
            onValueChange={(value) => {
              const [next] = value;
              // Pressing the active option again would clear the group; keep a choice.
              if (isThemePreference(next)) {
                themeStore.set(next);
              }
            }}
          >
            {themePreferences.map((option) => (
              <ToggleGroupItem key={option} value={option}>
                {themeLabels[option]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Home</h2>
          </CardTitle>
          <CardDescription>
            Restore the default apps on the Home screen and in the dock.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => {
              homeShortcutsStore.reset();
              dockStore.reset();
              toast.add({ title: "Home shortcuts restored", type: "success" });
            }}
          >
            Reset Home shortcuts
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
