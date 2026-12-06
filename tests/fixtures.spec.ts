import { test, expect } from "@playwright/test";
import { tasks } from "../lib/tasks";
import fs from "node:fs";
import path from "node:path";

const route = (task: string, variant: string) => `/fixture/${task}/${variant}`;
const screenshotDir = path.join(process.cwd(), "public", "artifacts", "v1", "screenshots");

for (const variant of ["reference", "candidate"] as const) {
  const isCandidate = variant === "candidate";
  test(`filter-panel | ${variant} | filter-mobile-drawer`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route("filter-panel", variant));
    await page.getByRole("button", { name: /Filters/ }).click();
    await expect(page.getByRole("dialog", { name: "Filter collection" })).toBeVisible();
    await expect(page.locator(".filter-drawer")).toHaveCSS("width", "390px");
  });
  test(`filter-panel | ${variant} | filter-keyboard-apply`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route("filter-panel", variant));
    await page.getByRole("button", { name: /Filters/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".filter-drawer")).toHaveCSS("animation-name", "none");
    await page.getByRole("radio", { name: /Editorial/ }).focus();
    await page.keyboard.press("Space");
    await page.getByRole("button", { name: /Show results/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".collection-item")).toHaveCount(2);
    await expect(page.getByRole("button", { name: /Filters/ })).toContainText("Editorial");
  });
  test(`filter-panel | ${variant} | filter-focus-return`, async ({ page }) => {
    test.fail(isCandidate, "Candidate intentionally loses focus when closing the drawer");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route("filter-panel", variant));
    const trigger = page.getByRole("button", { name: /Filters/ });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Close filters" }).click();
    await expect(trigger).toBeFocused();
  });
  test(`accessible-modal | ${variant} | modal-dialog-role`, async ({ page }) => {
    test.fail(isCandidate, "Candidate intentionally lacks a dialog accessible name");
    await page.goto(route("accessible-modal", variant));
    await page.getByRole("button", { name: "Request review" }).click();
    await expect(page.getByRole("dialog", { name: "Request a review" })).toBeVisible();
  });
  test(`accessible-modal | ${variant} | modal-escape`, async ({ page }) => {
    test.fail(isCandidate, "Candidate intentionally ignores Escape");
    await page.goto(route("accessible-modal", variant));
    await page.getByRole("button", { name: "Request review" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
  test(`accessible-modal | ${variant} | modal-focus-return`, async ({ page }) => {
    await page.goto(route("accessible-modal", variant));
    const trigger = page.getByRole("button", { name: "Request review" });
    await trigger.click();
    await page.getByRole("button", { name: "Close dialog" }).click();
    await expect(trigger).toBeFocused();
  });
  test(`svg-canvas | ${variant} | svg-select`, async ({ page }) => {
    await page.goto(route("svg-canvas", variant));
    const shape = page.getByRole("button", { name: "Blue shape" });
    await shape.click();
    await expect(shape).toHaveAttribute("aria-pressed", "true");
  });
  test(`svg-canvas | ${variant} | svg-keyboard-move`, async ({ page }) => {
    test.fail(isCandidate, "Candidate intentionally ignores keyboard movement");
    await page.goto(route("svg-canvas", variant));
    const shape = page.getByRole("button", { name: "Blue shape" });
    await shape.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("position")).toHaveText("175, 135");
  });
  test(`svg-canvas | ${variant} | svg-pointer-move`, async ({ page }) => {
    test.fail(isCandidate, "Candidate intentionally ignores pointer dragging");
    await page.goto(route("svg-canvas", variant));
    const shape = page.getByRole("button", { name: "Blue shape" });
    const box = await shape.boundingBox();
    if (!box) throw new Error("Shape not rendered");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 20, { steps: 5 });
    await page.mouse.up();
    await expect(page.getByTestId("position")).not.toHaveText("165, 135");
  });
}

for (const task of tasks) for (const variant of ["reference", "candidate"] as const) {
  test(`${task.id} | ${variant} | screenshots`, async ({ page }) => {
    fs.mkdirSync(screenshotDir, { recursive: true });
    for (const viewport of task.viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(route(task.id, variant));
      await page.evaluate(() => document.fonts.ready);
      if (task.id === "filter-panel") await page.getByRole("button", { name: /Filters/ }).click();
      if (task.id === "accessible-modal") await page.getByRole("button", { name: "Request review" }).click();
      if (task.id === "svg-canvas") await page.getByRole("button", { name: "Blue shape" }).click();
      await page.screenshot({ path: path.join(screenshotDir, `${task.id}-${variant}-${viewport.name}.png`), fullPage: false, animations: "disabled" });
    }
  });
}
