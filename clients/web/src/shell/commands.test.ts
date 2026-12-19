import { describe, expect, it } from "vite-plus/test";

import { buildCommands, filterCommands } from "./commands";

const apps = [
  { id: "settings", label: "Settings", keywords: ["preferences", "theme"] },
  { id: "accounts", label: "Accounts", keywords: ["brokers"] },
  { id: "journal", label: "Journal", keywords: [] },
];

const labels = (commands: ReturnType<typeof buildCommands>) => commands.map((c) => c.label);

describe("buildCommands", () => {
  it("offers open for every app and Home actions based on shortcuts", () => {
    expect(labels(buildCommands(apps, ["settings", "accounts"]))).toEqual([
      "Settings",
      "Accounts",
      "Journal",
      "Remove Settings from Home",
      "Move Settings right on Home",
      "Remove Accounts from Home",
      "Move Accounts left on Home",
      "Add Journal to Home",
    ]);
  });
});

describe("filterCommands", () => {
  const commands = buildCommands(apps, ["settings"]);

  it("returns everything for an empty query", () => {
    expect(filterCommands(commands, "  ")).toHaveLength(commands.length);
  });

  it("matches labels and keywords case-insensitively", () => {
    expect(labels(filterCommands(commands, "THEME"))).toEqual([
      "Settings",
      "Remove Settings from Home",
    ]);
    expect(labels(filterCommands(commands, "acc"))).toEqual(["Accounts", "Add Accounts to Home"]);
  });

  it("matches the start of words, so move does not match remove", () => {
    const all = buildCommands(apps, ["settings", "accounts"]);
    expect(labels(filterCommands(all, "move accounts"))).toEqual(["Move Accounts left on Home"]);
  });

  it("requires every term", () => {
    expect(labels(filterCommands(commands, "add journal"))).toEqual(["Add Journal to Home"]);
    expect(filterCommands(commands, "journal remove")).toEqual([]);
  });
});
