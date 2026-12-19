import { expect, test } from "@playwright/test";

test("opens an account from Home and goes Up to the list", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Home shortcuts" })
    .getByRole("link", { name: "Accounts" })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Accounts" })).toBeFocused();

  await page.getByRole("link", { name: /Funded 100K/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Funded 100K" })).toBeFocused();
  await expect(page).toHaveURL(/\/accounts\/demo-02$/);

  await page.getByRole("link", { name: "Accounts" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Accounts" })).toBeVisible();
});

test("an account deep link survives a refresh", async ({ page }) => {
  await page.goto("/accounts/demo-01");
  await expect(page.getByRole("heading", { level: 1, name: "Evaluation 50K" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Evaluation 50K" })).toBeVisible();
  await expect(page.getByText("$51,240.50")).toBeVisible();
});

test("an unknown account shows a not-found screen inside Accounts", async ({ page }) => {
  await page.goto("/accounts/missing");

  await expect(page.getByRole("heading", { level: 1, name: "Account not found" })).toBeVisible();
  await page.getByRole("link", { name: "Accounts" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Accounts" })).toBeVisible();
});

test("reorders Home shortcuts from the palette", async ({ page }) => {
  await page.goto("/");
  const links = page.getByRole("navigation", { name: "Home shortcuts" }).getByRole("link");
  await expect(links.nth(0)).toHaveText("Accounts");
  await expect(links.nth(1)).toHaveText("Strategies");

  await page.keyboard.press("Control+K");
  await page
    .getByRole("combobox", { name: "Search apps and commands" })
    .fill("move accounts right");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");

  await expect(links.nth(0)).toHaveText("Strategies");
  await expect(links.nth(1)).toHaveText("Accounts");
  await page.reload();
  await expect(links.nth(0)).toHaveText("Strategies");
  await expect(links.nth(1)).toHaveText("Accounts");
});
