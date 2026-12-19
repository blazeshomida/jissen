import { expect, test } from "@playwright/test";

test("Home loads with its heading", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Jissen");
  await expect(page.getByRole("heading", { level: 1, name: "Jissen" })).toBeVisible();
});

test("unknown paths show a not-found screen with a way Home", async ({ page }) => {
  await page.goto("/does-not-exist");

  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Go to Home" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Jissen" })).toBeVisible();
});
