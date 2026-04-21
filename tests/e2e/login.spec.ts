import { test, expect } from "@playwright/test";

test("renders the login page", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /continue into the workspace/i })).toBeVisible();
  await expect(page.getByText(/Todoist Enhanced Fidelity/i)).toBeVisible();
});
