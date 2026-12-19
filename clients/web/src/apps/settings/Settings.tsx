import { Button } from "@/components/ui/button";
import { homeShortcutsStore } from "@/shell/registry";
import { ScreenHeader } from "@/shell/ScreenHeader";
import { type ThemePreference, themePreferences, themeStore } from "@/shell/theme";
import { usePersistedStore } from "@/shell/usePersistedStore";

const themeLabels: Record<ThemePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

export function Settings() {
  const theme = usePersistedStore(themeStore);

  return (
    <main className="mx-auto grid max-w-2xl gap-8 p-8">
      <ScreenHeader title="Settings" up={{ label: "Home", to: "/" }} />

      <fieldset className="grid gap-3">
        <legend className="mb-2 text-headline">Appearance</legend>
        <div className="flex flex-wrap gap-4">
          {themePreferences.map((option) => (
            <label key={option} className="flex items-center gap-2">
              <input
                className="accent-primary"
                type="radio"
                name="theme"
                value={option}
                checked={theme === option}
                onChange={() => themeStore.set(option)}
              />
              {themeLabels[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <section className="grid gap-3" aria-labelledby="home-settings">
        <h2 id="home-settings" className="text-headline">
          Home
        </h2>
        <p className="text-subheadline text-muted-foreground">
          Restore the default shortcuts on the Home screen.
        </p>
        <Button className="w-fit" variant="outline" onClick={() => homeShortcutsStore.reset()}>
          Reset Home shortcuts
        </Button>
      </section>
    </main>
  );
}
