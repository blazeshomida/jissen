import { expect, test } from "@playwright/test";

test("Home loads with its heading", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Jissen");
  await expect(page.getByRole("heading", { level: 1, name: "Jissen" })).toBeVisible();
});
