export const outputPatterns = ["dist/**", "coverage/**", "playwright-report/**", "test-results/**"];
/** shadcn components, added and updated with `shadcn add`. */
export const shadcnPatterns = ["src/components/ui/**"];
export const testPatterns = ["src/**/*.test.{ts,tsx}"];
export const e2ePatterns = ["e2e/**/*.ts"];
/** Third-party agent skills, copied verbatim by `pnpm dlx skills` (see skills-lock.json). */
export const vendoredPatterns = [".claude/skills/**", "skills-lock.json"];
