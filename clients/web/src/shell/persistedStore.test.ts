import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { createPersistedStore } from "./persistedStore";

function store() {
  return createPersistedStore<string>({
    key: "test.v1",
    parse: (raw) => (typeof raw === "string" ? raw : "default"),
    serialize: (value) => value,
  });
}

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createPersistedStore", () => {
  it("reads, writes and resets through localStorage", () => {
    vi.stubGlobal("localStorage", memoryStorage());
    const subject = store();
    const listener = vi.fn();
    subject.subscribe(listener);

    expect(subject.get()).toBe("default");
    subject.set("saved");
    expect(localStorage.getItem("test.v1")).toBe('"saved"');
    expect(subject.get()).toBe("saved");
    subject.reset();
    expect(subject.get()).toBe("default");
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps updates in memory when localStorage is unavailable", () => {
    vi.stubGlobal("localStorage", undefined);
    const subject = store();

    subject.set("in-memory");
    expect(subject.get()).toBe("in-memory");
  });

  it("keeps updates in memory when writing throws", () => {
    const blocked = memoryStorage();
    blocked.setItem = () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    };
    vi.stubGlobal("localStorage", blocked);
    const subject = store();

    subject.set("in-memory");
    expect(subject.get()).toBe("in-memory");
  });

  it("falls back to defaults for corrupt stored JSON", () => {
    const storage = memoryStorage();
    storage.setItem("test.v1", "{not json");
    vi.stubGlobal("localStorage", storage);

    expect(store().get()).toBe("default");
  });
});
