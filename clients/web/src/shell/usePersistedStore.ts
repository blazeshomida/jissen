import type { PersistedStore } from "./persistedStore";

import { useSyncExternalStore } from "react";

export function usePersistedStore<T>(store: PersistedStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
