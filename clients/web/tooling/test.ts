import type { UserConfig } from "vite-plus";

import { testPatterns } from "./patterns.ts";

export const test = {
  include: testPatterns,
  // Return the real stylesheet so tests can check theme tokens (src/colorContrast.test.ts).
  css: { include: [/src\/index\.css/] },
} satisfies NonNullable<UserConfig["test"]>;
