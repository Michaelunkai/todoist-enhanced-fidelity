import { test, expect } from "@playwright/test";

test("renders the seeded inbox and project shell with dev auth bypass", async ({ page }) => {
  await page.goto("/app/inbox");

  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible();
  await expect(page.getByText("Michael's Workspace")).toBeVisible();
  await expect(page.getByRole("link", { name: /Personal/i })).toBeVisible();
  await expect(page.getByText("Draft the parity matrix")).toBeVisible();
});

test("quick add creates a new inbox task", async ({ page }) => {
  const taskName = `Quick add task ${Date.now()}`;

  await page.goto("/app/inbox");
  await page.getByRole("complementary").getByRole("button", { name: "Add task" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Task name").fill(taskName);
  await dialog.getByRole("button", { name: "Add task" }).click();

  await expect(page.getByText(taskName)).toBeVisible();
});

test("opens the seeded task detail route and shows metadata controls", async ({ page }) => {
  await page.goto("/app/task/seed-project-task");
  const metadataRail = page.locator("aside");

  await expect(page.locator('input[value="Ship the sync route"]')).toBeVisible();
  await expect(metadataRail.getByText("Project", { exact: true })).toBeVisible();
  await expect(metadataRail.getByText("Deadline", { exact: true })).toBeVisible();
  await expect(page.getByText("Subtasks")).toBeVisible();
  await expect(page.getByText("Comments")).toBeVisible();
});

test("keyboard navigation moves task focus and opens the focused task", async ({ page }) => {
  await page.goto("/app/upcoming");
  await page.getByRole("heading", { name: "Upcoming" }).click();

  const activeRow = page.locator("[data-task-row='true'][data-task-active='true']");

  await page.keyboard.press("j");
  await expect(activeRow).toContainText("Draft the parity matrix");

  await page.keyboard.press("j");
  await expect(activeRow).toContainText("Daily walk");

  await page.keyboard.press("j");
  await expect(activeRow).toContainText("Ship the sync route");

  await page.keyboard.press("k");
  await expect(activeRow).toContainText("Daily walk");

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/app\/task\/seed-recurring-task$/);
});
