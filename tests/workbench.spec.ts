import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

test("workbench routes and local review note", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Frontend evaluations, in focus" })).toBeVisible();
  await expect(page.locator(".table-row:not(.table-heading)")).toHaveCount(3);
  await page.getByRole("link", { name: "Responsive filter panel", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Acceptance criteria" })).toBeVisible();
  await page.getByRole("link", { name: /View review/ }).click();
  await expect(page.getByRole("heading", { name: "Visual comparison" })).toBeVisible();
  await page
    .getByLabel("Visual judgment and context")
    .fill("Drawer behavior matches the acceptance criteria; focus restoration needs attention.");
  await page.getByRole("button", { name: "Save note" }).click();
  await page.reload();
  await expect(page.getByLabel("Visual judgment and context")).toHaveValue(
    /focus restoration needs attention/,
  );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export note" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("filter-panel-review-note.json");
});

test("workbench desktop and mobile captures", async ({ page }) => {
  const output = path.join(process.cwd(), "public", "artifacts", "v1", "workbench");
  fs.mkdirSync(output, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(output, "overview-desktop.png"),
    animations: "disabled",
  });
  await page.goto("/tasks/filter-panel/review");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, "review-desktop.png"), animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, "overview-mobile.png"), animations: "disabled" });
});
