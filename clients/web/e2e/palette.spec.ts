import { type Page, expect, test } from "@playwright/test";

const palette = (page: Page) => page.getByRole("dialog", { name: "Search apps and commands" });
const search = (page: Page) => page.getByRole("combobox", { name: "Search apps and commands" });

test("Ctrl+K opens the palette, Enter opens an app, Back skips the palette", async ({ page }) => {
  await page.goto("/");
  // The Ctrl+K listener attaches when the app mounts, so wait for the screen first.
  await expect(page.locator("main h1")).toBeVisible();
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
  await expect(page.locator("main h1")).toBeVisible();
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
  const links = page.getByRole("navigation", { name: "Home shortcuts" }).getByRole("link");
  await expect(links).toHaveCount(10);
  await expect(links.last()).toHaveText("Settings");

  await page.keyboard.press("Control+K");
  await search(page).fill("remove settings");
  await expect(page.getByRole("option", { name: "Remove Settings from Home" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Remove Settings from Home" })).toBeHidden();
  await page.keyboard.press("Escape");

  await expect(links).toHaveCount(9);
  await expect(links.last()).toHaveText("Reports");
  await page.reload();
  await expect(links).toHaveCount(9);

  await page.keyboard.press("Control+K");
  await search(page).fill("add");
  await page.getByRole("option", { name: "Add Settings to Home" }).click();
  await page.keyboard.press("Escape");
  await expect(links).toHaveCount(10);
  await expect(links.last()).toHaveText("Settings");
});

test("opening the app already on screen closes the palette and keeps focus", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Home shortcuts" })
    .getByRole("link", { name: "Settings" })
    .click();
  const theme = page.getByRole("button", { name: "Dark" });
  await theme.focus();

  await page.keyboard.press("Control+K");
  await search(page).fill("settings");
  await page.keyboard.press("Enter");

  await expect(palette(page)).toBeHidden();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(theme).toBeFocused();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the bottom search bar opens a full-screen search sheet", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search apps" }).click();
    await expect(palette(page)).toBeVisible();
    await expect(search(page)).toBeFocused();
    await expect
      .poll(() => palette(page).boundingBox())
      .toMatchObject({ x: 0, y: 0, width: 390, height: 844 });

    await page.getByRole("button", { name: "Close search" }).click();
    await expect(palette(page)).toBeHidden();

    await page.getByRole("button", { name: "Search apps" }).click();
    await search(page).fill("acc");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1, name: "Accounts" })).toBeFocused();
  });

  test("the header has a round Back button and a search button", async ({ page }) => {
    await page.goto("/settings");
    const searchButton = page.getByRole("button", { name: "Search apps" });
    const searchBox = await searchButton.boundingBox();
    await searchButton.click();
    await expect(palette(page)).toBeVisible();
    // Close sits exactly where the search button was.
    await expect
      .poll(() => page.getByRole("button", { name: "Close search" }).boundingBox())
      .toEqual(searchBox);
    await page.keyboard.press("Escape");

    await page.getByRole("link", { name: "Back to Home" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Jissen" })).toBeVisible();
  });
});

test.describe("on a short phone screen, as with the keyboard up", () => {
  test.use({ viewport: { width: 390, height: 360 } });

  test("only the results scroll, inside the sheet", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search apps" }).click();
    await expect(search(page)).toBeFocused();
    await expect
      .poll(() => palette(page).boundingBox())
      .toMatchObject({ x: 0, y: 0, width: 390, height: 360 });

    const results = page.getByRole("listbox", { name: "Suggestions" });
    const sheet = await palette(page).boundingBox();
    const list = await results.boundingBox();
    expect(list!.y + list!.height).toBeLessThanOrEqual(sheet!.y + sheet!.height);
    await expect(results).toHaveCSS("overscroll-behavior-y", "none");

    await results.hover();
    await page.mouse.wheel(0, 400);
    await expect.poll(() => results.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect(search(page)).toBeInViewport();
    expect(await page.evaluate("window.scrollY")).toBe(0);
  });

  test("a query puts the best match first as the top hit", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search apps" }).click();
    await search(page).fill("sett");
    const topHit = page.getByRole("group", { name: "Top hit" }).getByRole("option");
    await expect(topHit).toHaveText(/Settings/);
    await expect(topHit).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("on a touch screen", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("tapping search focuses the search field", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search apps" }).tap();
    await expect(search(page)).toBeFocused();
    await page.getByRole("button", { name: "Close search" }).tap();
    await expect(palette(page)).toBeHidden();

    await page.goto("/settings");
    await page.getByRole("button", { name: "Search apps" }).tap();
    await expect(search(page)).toBeFocused();
  });
});

test("clicking the toolbar search field focuses the search field", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("button", { name: /^Search apps/ }).click();
  await expect(palette(page)).toBeVisible();
  await expect(search(page)).toBeFocused();
});
