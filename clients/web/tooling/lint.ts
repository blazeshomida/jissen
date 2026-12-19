import type { UserConfig } from "vite-plus";

import { outputPatterns, shadcnPatterns, testPatterns, vendoredPatterns } from "./patterns.ts";

type LintOptions = NonNullable<UserConfig["lint"]>;

const plugins = [
  "eslint",
  "typescript",
  "unicorn",
  "oxc",
  "react",
  "jsx-a11y",
] satisfies LintOptions["plugins"];

export const lint = {
  plugins,
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "warn",
  },
  ignorePatterns: [...outputPatterns, ...vendoredPatterns],
  jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
  rules: {
    "react/react-in-jsx-scope": "off",
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { allowConstantExport: true }],
    "vite-plus/prefer-vite-plus-imports": "error",
  },
  options: {
    reportUnusedDisableDirectives: "error",
    typeAware: true,
    typeCheck: true,
  },
  overrides: [
    {
      // Keep shadcn components as the CLI writes them so `shadcn add --diff` stays
      // readable. These rules flag upstream patterns (ARIA roles on divs, style
      // casts, variant exports); strict TypeScript still applies.
      files: shadcnPatterns,
      rules: {
        "jsx-a11y/prefer-tag-over-role": "off",
        "jsx-a11y/click-events-have-key-events": "off",
        "jsx-a11y/no-noninteractive-element-interactions": "off",
        "jsx-a11y/label-has-associated-control": "off",
        "typescript/no-unsafe-type-assertion": "off",
        "react/only-export-components": "off",
        "react/jsx-no-constructed-context-values": "off",
        "react/no-array-index-key": "off",
        "react/no-object-type-as-default-prop": "off",
      },
    },
    {
      files: testPatterns,
      plugins: [...plugins, "vitest"],
      env: { vitest: true },
    },
  ],
} satisfies LintOptions;
