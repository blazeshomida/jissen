import { useEffect, useSyncExternalStore } from "react";

import { resolveDark, themeStore } from "./theme";
import { usePersistedStore } from "./usePersistedStore";

const darkQuery = "(prefers-color-scheme: dark)";

function subscribeSystem(listener: () => void) {
  const media = globalThis.matchMedia?.(darkQuery);
  media?.addEventListener("change", listener);
  return () => media?.removeEventListener("change", listener);
}

function systemDark() {
  return globalThis.matchMedia?.(darkQuery).matches ?? false;
}

/** Applies the stored theme preference to the document root. Renders nothing. */
export function ThemeController(): null {
  const preference = usePersistedStore(themeStore);
  const system = useSyncExternalStore(subscribeSystem, systemDark, () => false);
  const dark = resolveDark(preference, system);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [dark]);

  return null;
}
