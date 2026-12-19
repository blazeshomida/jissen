/**
 * A small external store backed by `localStorage`.
 *
 * Stored values are untrusted: `parse` narrows them and falls back to defaults.
 * Plain TypeScript with no router or DOM framework imports, so it can be shared later.
 */
export interface PersistedStore<T> {
  readonly get: () => T;
  readonly set: (value: T) => void;
  readonly reset: () => void;
  readonly subscribe: (listener: () => void) => () => void;
}

function storage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createPersistedStore<T>(options: {
  key: string;
  parse: (raw: unknown) => T;
  serialize: (value: T) => unknown;
}): PersistedStore<T> {
  const { key, parse, serialize } = options;
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; value: T } | undefined;

  function read(): T {
    let raw: string | null = null;
    try {
      raw = storage()?.getItem(key) ?? null;
    } catch {
      raw = null;
    }
    if (cache && cache.raw === raw) {
      return cache.value;
    }
    let decoded: unknown = undefined;
    if (raw !== null) {
      try {
        decoded = JSON.parse(raw);
      } catch {
        decoded = undefined;
      }
    }
    const value = parse(decoded);
    cache = { raw, value };
    return value;
  }

  function notify() {
    for (const listener of listeners) {
      listener();
    }
  }

  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) {
      notify();
    }
  }

  return {
    get: read,
    set: (value) => {
      try {
        storage()?.setItem(key, JSON.stringify(serialize(value)));
      } catch {
        // Storage can be full or disabled; keep the in-memory value for this session.
        cache = { raw: cache?.raw ?? null, value };
      }
      notify();
    },
    reset: () => {
      try {
        storage()?.removeItem(key);
      } catch {
        // Ignore unavailable storage.
      }
      cache = undefined;
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      if (listeners.size === 1) {
        globalThis.addEventListener?.("storage", onStorage);
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          globalThis.removeEventListener?.("storage", onStorage);
        }
      };
    },
  };
}
