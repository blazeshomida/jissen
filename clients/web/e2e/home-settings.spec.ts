import { expect, test } from "@playwright/test";

test("opens Settings from a Home shortcut and returns with Back", async ({ page }) => {
  await page.goto("/");

  const shortcuts = page.getByRole("navigation", { name: "Home shortcuts" });
  await shortcuts.getByRole("link", { name: "Settings" }).click();

  const heading = page.getByRole("heading", { level: 1, name: "Settings" });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS("outline-style", "none");

  await page.goBack();
  const home = page.getByRole("heading", { level: 1, name: "Jissen" });
  await expect(home).toBeFocused();
  await expect(home).toHaveCSS("outline-style", "none");
});

test("a heading focused by keyboard navigation shows no ring", async ({ page }) => {
  await page.goto("/");

  const shortcuts = page.getByRole("navigation", { name: "Home shortcuts" });
  await shortcuts.getByRole("link", { name: "Settings" }).focus();
  await page.keyboard.press("Enter");

  const heading = page.getByRole("heading", { level: 1, name: "Settings" });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS("outline-style", "none");
});

test("theme choice persists across reloads", async ({ page }) => {
  await page.goto("/settings");

  const dark = page.getByRole("button", { name: "Dark" });
  await dark.click();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.reload();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.getByRole("button", { name: "Light" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("invalid stored shortcuts fall back to defaults, and reset restores them", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("jissen.home.v1", "{not json");
    }
  });
  await page.goto("/");
  const shortcuts = page.getByRole("navigation", { name: "Home shortcuts" });
  await expect(shortcuts.getByRole("link", { name: "Settings" })).toBeVisible();

  await page.evaluate(() =>
    localStorage.setItem("jissen.home.v1", JSON.stringify({ version: 1, shortcuts: [] })),
  );
  await page.reload();
  await expect(page.getByText("No shortcuts on Home yet.")).toBeVisible();

  await page.goto("/settings");
  await page.getByRole("button", { name: "Reset Home shortcuts" }).click();
  await expect(page.getByText("Home shortcuts restored")).toBeVisible();
  await page.goto("/");
  await expect(shortcuts.getByRole("link", { name: "Settings" })).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("lays Home shortcuts out in four columns", async ({ page }) => {
    await page.goto("/");

    const grid = page.getByRole("navigation", { name: "Home shortcuts" }).getByRole("list");
    // Four track sizes, such as "73.5px 73.5px 73.5px 73.5px".
    await expect(grid).toHaveCSS("grid-template-columns", /^\S+ \S+ \S+ \S+$/);
  });
});
