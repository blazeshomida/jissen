import { describe, expect, it } from "vite-plus/test";

import { addShortcut, moveShortcut, parseHomeShortcuts, removeShortcut } from "./homeShortcuts";

const known = ["settings", "accounts", "journal"];
const defaults = ["settings"];

describe("parseHomeShortcuts", () => {
  it("keeps known ids in stored order", () => {
    expect(
      parseHomeShortcuts({ version: 1, shortcuts: ["journal", "settings"] }, known, defaults),
    ).toEqual(["journal", "settings"]);
  });

  it("drops unknown, duplicate and non-string ids", () => {
    expect(
      parseHomeShortcuts(
        { version: 1, shortcuts: ["accounts", "removed-app", 7, "accounts", null] },
        known,
        defaults,
      ),
    ).toEqual(["accounts"]);
  });

  it("keeps an intentionally empty Home", () => {
    expect(parseHomeShortcuts({ version: 1, shortcuts: [] }, known, defaults)).toEqual([]);
  });

  it.each([
    undefined,
    null,
    "settings",
    [],
    { shortcuts: ["accounts"] },
    { version: 2, shortcuts: [] },
  ])("falls back to defaults for %j", (raw) => {
    expect(parseHomeShortcuts(raw, known, defaults)).toEqual(defaults);
  });
});

describe("shortcut edits", () => {
  it("adds once and removes", () => {
    expect(addShortcut(["settings"], "accounts")).toEqual(["settings", "accounts"]);
    expect(addShortcut(["settings"], "settings")).toEqual(["settings"]);
    expect(removeShortcut(["settings", "accounts"], "settings")).toEqual(["accounts"]);
  });

  it("moves within bounds only", () => {
    expect(moveShortcut(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moveShortcut(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(moveShortcut(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moveShortcut(["a", "b", "c"], "missing", 1)).toEqual(["a", "b", "c"]);
  });
});
