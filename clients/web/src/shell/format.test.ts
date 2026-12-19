import { describe, expect, it } from "vite-plus/test";

import { formatMoney, formatTimestamp } from "./format";

describe("formatMoney", () => {
  it("formats decimal strings with optional signs", () => {
    expect(formatMoney("51240.50", "USD")).toBe("$51,240.50");
    expect(formatMoney("412.25", "USD", true)).toBe("+$412.25");
    expect(formatMoney("-318.75", "USD", true)).toBe("-$318.75");
    expect(formatMoney("0", "USD", true)).toBe("$0.00");
  });

  it("keeps precision beyond binary floating point", () => {
    expect(formatMoney("9007199254740993.01", "USD")).toBe("$9,007,199,254,740,993.01");
  });
});

describe("formatTimestamp", () => {
  it("shows UTC explicitly", () => {
    expect(formatTimestamp("2026-12-18T21:00:00Z")).toBe("Dec 18, 2026, 9:00 PM UTC");
  });
});
