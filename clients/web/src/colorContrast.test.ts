import { describe, expect, it } from "vite-plus/test";

import css from "./index.css?raw";

type Rgba = readonly [r: number, g: number, b: number, a: number];
type Tokens = ReadonlyMap<string, string>;

/** Reads the custom properties declared in the first top-level rule with this selector. */
function readBlock(selector: string): Map<string, string> {
  const start = css.search(new RegExp(`^${selector.replace(".", "\\.")} \\{$`, "m"));
  expect(start, `${selector} block`).toBeGreaterThanOrEqual(0);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  const tokens = new Map<string, string>();
  for (const [, name, value] of body.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)) {
    if (name !== undefined && value !== undefined) tokens.set(name, value.trim());
  }
  return tokens;
}

const light: Tokens = readBlock(":root");
const dark: Tokens = new Map([...light, ...readBlock(".dark")]);

function resolve(tokens: Tokens, name: string): Rgba {
  let value = tokens.get(name);
  for (let depth = 0; value?.startsWith("var(") && depth < 5; depth += 1) {
    value = tokens.get(value.slice(6, -1));
  }
  if (value === undefined) throw new Error(`--${name} is not a color token`);
  const hex = /^#([\da-f]{6})$/i.exec(value)?.[1];
  if (hex !== undefined) {
    const n = Number.parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(value);
  if (rgb === null) throw new Error(`--${name} has an unsupported value: ${value}`);
  const [, r, g, b, a] = rgb.map(Number);
  return [r ?? 0, g ?? 0, b ?? 0, a ?? 1];
}

function over([r, g, b, a]: Rgba, [br, bg, bb]: Rgba): Rgba {
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1];
}

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.040_45 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]: Rgba): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(tokens: Tokens, text: string, surface: string): number {
  const background = resolve(tokens, surface);
  const [a, b] = [luminance(over(resolve(tokens, text), background)), luminance(background)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const surfaces = ["background", "card", "popover"];
const textTokens = [
  "foreground",
  "muted-foreground",
  "link",
  "gain",
  "loss",
  "warning",
  "destructive",
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s colors", (_mode, tokens) => {
  it.each(textTokens.flatMap((text) => surfaces.map((surface) => [text, surface])))(
    "%s text on %s meets WCAG AA (4.5:1)",
    (text, surface) => {
      expect(contrast(tokens, text, surface)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("keeps primary button labels at 3:1 or more", () => {
    expect(contrast(tokens, "primary-foreground", "primary")).toBeGreaterThanOrEqual(3);
  });
});
