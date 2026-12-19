import { useSyncExternalStore } from "react";

import { dockLimits } from "./dock";

const tablet = "(min-width: 48rem)";
const desktop = "(min-width: 64rem)";

function limit(): number {
  const media = globalThis.matchMedia;
  if (media === undefined) {
    return dockLimits.phone;
  }
  if (media(desktop).matches) {
    return dockLimits.desktop;
  }
  return media(tablet).matches ? dockLimits.tablet : dockLimits.phone;
}

function subscribe(listener: () => void) {
  const queries = [tablet, desktop].map((query) => globalThis.matchMedia?.(query));
  for (const query of queries) {
    query?.addEventListener("change", listener);
  }
  return () => {
    for (const query of queries) {
      query?.removeEventListener("change", listener);
    }
  };
}

/** How many apps the dock shows at the current screen width. */
export function useDockLimit(): number {
  return useSyncExternalStore(subscribe, limit, () => dockLimits.phone);
}
