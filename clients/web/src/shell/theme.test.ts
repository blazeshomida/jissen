import { describe, expect, it } from "vite-plus/test";

import { parseThemePreference, resolveDark } from "./theme";

describe("theme preference", () => {
  it("accepts known values and defaults to system", () => {
    expect(parseThemePreference("dark")).toBe("dark");
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("blue")).toBe("system");
    expect(parseThemePreference(undefined)).toBe("system");
  });

  it("resolves system against the platform setting", () => {
    expect(resolveDark("system", true)).toBe(true);
    expect(resolveDark("system", false)).toBe(false);
    expect(resolveDark("light", true)).toBe(false);
    expect(resolveDark("dark", false)).toBe(true);
  });
});
