import { createPersistedStore } from "./persistedStore";

export const themePreferences = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof themePreferences)[number];

export function parseThemePreference(raw: unknown): ThemePreference {
  return themePreferences.find((option) => option === raw) ?? "system";
}

export const themeStore = createPersistedStore<ThemePreference>({
  key: "jissen.theme.v1",
  parse: parseThemePreference,
  serialize: (value) => value,
});

export function resolveDark(preference: ThemePreference, systemDark: boolean): boolean {
  return preference === "dark" || (preference === "system" && systemDark);
}
