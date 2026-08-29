import { test, expect } from "@playwright/test";

test("a new user can register and land on the dashboard", async ({ page }) => {
  const uniqueEmail = `e2e_${Date.now()}@example.com`;

  await page.goto("/register");

  await page.getByPlaceholder("Acme Agency").fill("E2E Test Co");
  await page.locator('input[type="text"]').nth(1).fill("E2E Tester");
  await page.locator('input[type="email"]').fill(uniqueEmail);
  await page.locator('input[type="password"]').fill("testpass123");

  await page.getByRole("button", { name: "Create workspace" }).click();

  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByText("Turn one piece of content into every channel")).toBeVisible();
});

test("wrong password on login shows an error", async ({ page }) => {
  await page.goto("/login");
  await page.locator('input[type="email"]').fill("nonexistent@example.com");
  await page.locator('input[type="password"]').fill("wrongpassword");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByText(/failed|invalid/i)).toBeVisible();
});