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

  test("the keyboard stand-in sits where the field opens, so iOS doesn't scroll the page", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main h1")).toBeVisible();
    // Record where the hidden stand-in field is placed when the tap focuses it.
    await page.evaluate(`(() => {
      window.standInTops = [];
      new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node instanceof HTMLInputElement) window.standInTops.push(node.style.top);
          }
        }
      }).observe(document.body, { childList: true });
    })()`);
    await page.getByRole("button", { name: "Search apps" }).tap();
    await expect(search(page)).toBeFocused();
    expect(await page.evaluate("window.standInTops")).toEqual(["22px"]);
    expect(await page.evaluate("window.scrollY")).toBe(0);
  });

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

const gridApps = (page: Page) =>
  page.getByRole("navigation", { name: "Home shortcuts" }).getByRole("link");

test.describe("Home on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("has no dock: every app is in the grid", async ({ page }) => {
    await page.goto("/");
    await expect(gridApps(page)).toHaveCount(10);
    await expect(page.getByRole("navigation", { name: "Dock" })).toHaveCount(0);
    await page.keyboard.press("Control+K");
    await search(page).fill("dock");
    await expect(page.getByRole("option", { name: /Dock/ })).toHaveCount(0);
  });

  test("edit mode removes apps with minus badges", async ({ page }) => {
    await page.goto("/");
    await gridApps(page).first().click({ button: "right" });
    const done = page.getByRole("button", { name: "Done" });
    await expect(done).toBeVisible();

    // Taps don't open apps while editing.
    await gridApps(page).first().click();
    await expect(page).toHaveURL(/\/$/);

    await page.getByRole("button", { name: "Remove Reports from Home" }).click();
    await expect(gridApps(page)).toHaveCount(9);

    await done.click();
    await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(0);
    await gridApps(page).first().click();
    await expect(page).not.toHaveURL(/\/$/);
  });
});

test("the page behind the palette is inert and doesn't scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 });
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  await page.keyboard.press("Control+K");
  await expect(search(page)).toBeFocused();

  const app = page.locator("#root");
  await expect(app).toHaveJSProperty("inert", true);
  await expect(app).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

  // Tab never reaches the page behind.
  for (let step = 0; step < 6; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each Tab depends on the last.
    await page.keyboard.press("Tab");
    // oxlint-disable-next-line no-await-in-loop -- checked after every Tab.
    expect(await app.evaluate((root) => root.contains(root.ownerDocument.activeElement))).toBe(
      false,
    );
  }

  await page.mouse.wheel(0, 400);
  expect(await page.evaluate("window.scrollY")).toBe(0);

  await page.keyboard.press("Escape");
  await expect(palette(page)).toBeHidden();
  await expect(app).toHaveJSProperty("inert", false);
});

test.describe("touch scrolling in the phone search sheet", () => {
  test.use({ viewport: { width: 390, height: 500 }, hasTouch: true, isMobile: true });

  test("a drag scrolls the results", async ({ page, context }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Search apps" }).tap();
    await expect(search(page)).toBeFocused();

    const results = page.getByRole("listbox", { name: "Suggestions" });
    const box = (await results.boundingBox())!;
    const x = box.x + 100;
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y: box.y + box.height - 20 }],
    });
    for (let step = 1; step <= 10; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- touch moves happen in order.
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: box.y + box.height - 20 - step * 20 }],
      });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(() => results.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  });
});
