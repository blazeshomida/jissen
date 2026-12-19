import { type Page, expect, test } from "@playwright/test";

const palette = (page: Page) => page.getByRole("dialog", { name: "Search apps and commands" });
const search = (page: Page) => page.getByRole("combobox", { name: "Search apps and commands" });

test("Ctrl+K opens the palette, Enter opens an app, Back skips the palette", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+K");

  await expect(palette(page)).toBeVisible();
  await expect(search(page)).toBeFocused();
  await expect(page).toHaveURL(/[?&]palette=true/);

  await search(page).fill("sett");
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeFocused();
  await expect(palette(page)).toBeHidden();
  await expect(page).toHaveURL(/\/settings$/);

  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Jissen" })).toBeVisible();
  await expect(palette(page)).toBeHidden();
});

test("Escape closes the palette and returns focus to the search button", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: /Search apps/ });
  await button.click();
  await expect(palette(page)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
  await expect(button).toBeFocused();
});

test("browser Back closes the palette", async ({ page }) => {
  await page.goto("/settings");
  await page.keyboard.press("Control+K");
  await expect(palette(page)).toBeVisible();

  await page.goBack();
  await expect(palette(page)).toBeHidden();
  await expect(page).toHaveURL(/\/settings$/);
});

test("a palette link opens over the current screen and closes in place", async ({ page }) => {
  await page.goto("/settings?palette=true");

  await expect(palette(page)).toBeVisible();
  // The screen behind a modal is hidden from the accessibility tree, so check the DOM.
  await expect(page.locator("main h1")).toHaveText("Settings");

  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
  await expect(page).toHaveURL(/\/settings$/);
});

test("adds and removes Home shortcuts from the palette", async ({ page }) => {
  await page.goto("/");
  const shortcuts = page.getByRole("navigation", { name: "Home shortcuts" });
  await expect(shortcuts.getByRole("link", { name: "Settings" })).toBeVisible();

  await page.keyboard.press("Control+K");
  await search(page).fill("remove settings");
  await expect(page.getByRole("option", { name: "Remove Settings from Home" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Remove Settings from Home" })).toBeHidden();
  await page.keyboard.press("Escape");

  await expect(page.getByText("No shortcuts on Home yet.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("No shortcuts on Home yet.")).toBeVisible();

  await page.keyboard.press("Control+K");
  await search(page).fill("add");
  await page.getByRole("option", { name: "Add Settings to Home" }).click();
  await page.keyboard.press("Escape");
  await expect(shortcuts.getByRole("link", { name: "Settings" })).toBeVisible();
});

test("opening the app already on screen closes the palette and keeps focus", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Home shortcuts" })
    .getByRole("link", { name: "Settings" })
    .click();
  const theme = page.getByRole("radio", { name: "Dark" });
  await theme.focus();

  await page.keyboard.press("Control+K");
  await search(page).fill("settings");
  await page.keyboard.press("Enter");

  await expect(palette(page)).toBeHidden();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(theme).toBeFocused();
});
