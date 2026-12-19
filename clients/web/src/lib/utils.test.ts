import { cn } from "cn";
import { expect, test } from "vite-plus/test";

test("iOS text style tokens merge as font sizes, not colors", () => {
  expect(cn("text-callout", "text-primary-foreground")).toBe(
    "text-callout text-primary-foreground",
  );
  expect(cn("text-body text-muted-foreground")).toBe("text-body text-muted-foreground");
  expect(cn("text-sm", "text-body")).toBe("text-body");
  expect(cn("text-callout", "text-footnote")).toBe("text-footnote");
});
