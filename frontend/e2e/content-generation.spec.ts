import { test, expect } from "@playwright/test";

test("user can upload content and generate a post (mocked API)", async ({ page }) => {
  const uniqueEmail = `e2e_gen_${Date.now()}@example.com`;

  // Register a fresh account
  await page.goto("/register");
  await page.getByPlaceholder("Acme Agency").fill("E2E Gen Co");
  await page.locator('input[type="text"]').nth(1).fill("Gen Tester");
  await page.locator('input[type="email"]').fill(uniqueEmail);
  await page.locator('input[type="password"]').fill("testpass123");
  await page.getByRole("button", { name: "Create workspace" }).click();
  await expect(page).toHaveURL(/.*dashboard/);

  // Intercept the generate call so no real Groq API usage happens
  await page.route("**/api/content/*/generate", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          asset_id: "mock-asset-id-123",
          content_id: "mock-content-id",
          channel: "linkedin",
          status: "draft",
          body: "This is a mocked LinkedIn post for E2E testing.",
          created_at: new Date().toISOString(),
        },
      ]),
    });
  });

  // Add source content
  await page.getByPlaceholder("Paste your blog post or transcript here…").fill(
    "This is test blog content for the E2E generation test."
  );
  await page.getByRole("button", { name: "Add content" }).click();

  // Generate
  await page.getByRole("button", { name: /Generate post/ }).click();

  // Confirm the mocked result renders
  await expect(page.getByText("This is a mocked LinkedIn post for E2E testing.")).toBeVisible();
});