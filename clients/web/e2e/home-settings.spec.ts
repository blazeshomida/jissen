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

  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.reload();
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.getByRole("radio", { name: "Light" }).check();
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
  await page.goto("/");
  await expect(shortcuts.getByRole("link", { name: "Settings" })).toBeVisible();
});
