import { expect, test } from "@playwright/test";

test("la página de inicio carga en español (prueba de humo)", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("ClarifyAI");
  await expect(page.getByRole("heading", { level: 1, name: "ClarifyAI" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});
