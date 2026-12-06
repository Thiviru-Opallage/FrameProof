import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { tasks } from "../lib/tasks";

type Observation = { passed: boolean; evidence: string };
type Probe = { taskId: string; criterionId: string; check: (page: Page) => Promise<Observation> };
const route = (task: string, variant: string) => `/fixture/${task}/${variant}`;
const screenshotDir = path.join(process.cwd(), "public", "artifacts", "v1", "screenshots");

async function nextFrame(page: Page) {
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
}

const probes: Probe[] = [
  {
    taskId: "filter-panel",
    criterionId: "filter-mobile-drawer",
    check: async (page) => {
      await page.getByRole("button", { name: /Filters/ }).click();
      const dialog = page.getByRole("dialog", { name: "Filter collection" });
      const visible = await dialog.isVisible();
      const width = visible
        ? await dialog.evaluate((element) => Math.round(element.getBoundingClientRect().width))
        : 0;
      return {
        passed: visible && width === 390,
        evidence: `Drawer visible: ${visible}; measured width: ${width}px at a 390px viewport`,
      };
    },
  },
  {
    taskId: "filter-panel",
    criterionId: "filter-keyboard-apply",
    check: async (page) => {
      await page.getByRole("button", { name: /Filters/ }).focus();
      await page.keyboard.press("Enter");
      const animation = await page
        .locator(".filter-drawer")
        .evaluate((element) => getComputedStyle(element).animationName);
      await page.getByRole("radio", { name: "Editorial" }).focus();
      await page.keyboard.press("Space");
      await page.getByRole("button", { name: /Show results/ }).focus();
      await page.keyboard.press("Enter");
      const count = await page.locator(".collection-item").count();
      const label = await page.getByRole("button", { name: /Filters/ }).innerText();
      return {
        passed: count === 2 && label.includes("Editorial") && animation === "none",
        evidence: `Keyboard selection: ${label.trim()}; matching items: ${count}; keyboard entrance animation: ${animation}`,
      };
    },
  },
  {
    taskId: "filter-panel",
    criterionId: "filter-focus-return",
    check: async (page) => {
      const trigger = page.getByRole("button", { name: /Filters/ });
      await trigger.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("button", { name: "Close filters" }).click();
      await nextFrame(page);
      const restored = await trigger.evaluate((element) => document.activeElement === element);
      const active = await page.evaluate(
        () => document.activeElement?.tagName.toLowerCase() ?? "none",
      );
      return {
        passed: restored,
        evidence: restored
          ? "Focus returned to the Filters trigger"
          : `Focus did not return to the Filters trigger; active element: ${active}`,
      };
    },
  },
  {
    taskId: "accessible-modal",
    criterionId: "modal-dialog-role",
    check: async (page) => {
      await page.getByRole("button", { name: "Request review" }).click();
      const named = await page.getByRole("dialog", { name: "Request a review" }).count();
      const modal = await page.getByRole("dialog").getAttribute("aria-modal");
      return {
        passed: named === 1 && modal === "true",
        evidence: `Named dialog count: ${named}; aria-modal: ${modal ?? "missing"}`,
      };
    },
  },
  {
    taskId: "accessible-modal",
    criterionId: "modal-escape",
    check: async (page) => {
      await page.getByRole("button", { name: "Request review" }).click();
      await page.keyboard.press("Escape");
      const remaining = await page.getByRole("dialog").count();
      return { passed: remaining === 0, evidence: `Dialogs remaining after Escape: ${remaining}` };
    },
  },
  {
    taskId: "accessible-modal",
    criterionId: "modal-focus-return",
    check: async (page) => {
      const trigger = page.getByRole("button", { name: "Request review" });
      await trigger.click();
      await page.getByRole("button", { name: "Close dialog" }).click();
      await nextFrame(page);
      const restored = await trigger.evaluate((element) => document.activeElement === element);
      return {
        passed: restored,
        evidence: restored
          ? "Focus returned to Request review"
          : "Focus did not return to Request review",
      };
    },
  },
  {
    taskId: "svg-canvas",
    criterionId: "svg-select",
    check: async (page) => {
      const shape = page.getByRole("button", { name: "Blue shape" });
      await shape.click();
      const pressed = await shape.getAttribute("aria-pressed");
      return {
        passed: pressed === "true",
        evidence: `Selected state after click: ${pressed ?? "missing"}`,
      };
    },
  },
  {
    taskId: "svg-canvas",
    criterionId: "svg-keyboard-move",
    check: async (page) => {
      const shape = page.getByRole("button", { name: "Blue shape" });
      await shape.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("ArrowRight");
      const position = (await page.getByTestId("position").innerText()).trim();
      return {
        passed: position === "175, 135",
        evidence: `Position after ArrowRight: ${position}; expected: 175, 135`,
      };
    },
  },
  {
    taskId: "svg-canvas",
    criterionId: "svg-pointer-move",
    check: async (page) => {
      const shape = page.getByRole("button", { name: "Blue shape" });
      const box = await shape.boundingBox();
      if (!box) return { passed: false, evidence: "Blue shape was not rendered" };
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 40, y + 20, { steps: 5 });
      await page.mouse.up();
      const position = (await page.getByTestId("position").innerText()).trim();
      return {
        passed: position !== "165, 135",
        evidence: `Position after a 40px × 20px drag: ${position}; start: 165, 135`,
      };
    },
  },
];

for (const probe of probes) {
  for (const variant of ["reference", "candidate"] as const) {
    test(`${probe.taskId} | ${variant} | ${probe.criterionId}`, async ({ page }, testInfo) => {
      const task = tasks.find((item) => item.id === probe.taskId)!;
      const viewport =
        probe.taskId === "filter-panel"
          ? task.viewports.find((item) => item.name === "mobile")!
          : task.viewports.find((item) => item.name === "desktop")!;
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(route(probe.taskId, variant));
      await page.waitForLoadState("networkidle");
      const observation = await probe.check(page);
      await testInfo.attach("frameproof-observation", {
        body: Buffer.from(JSON.stringify(observation)),
        contentType: "application/json",
      });
      const criterion = task.criteria.find((item) => item.id === probe.criterionId)!;
      const expectedPass = variant === "reference" || criterion.candidateExpected === "pass";
      expect(observation.passed, observation.evidence).toBe(expectedPass);
    });
  }
}

for (const task of tasks) {
  for (const variant of ["reference", "candidate"] as const) {
    test(`${task.id} | ${variant} | screenshots`, async ({ page }) => {
      fs.mkdirSync(screenshotDir, { recursive: true });
      for (const viewport of task.viewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route(task.id, variant));
        await page.waitForLoadState("networkidle");
        await page.evaluate(() => document.fonts.ready);
        if (task.id === "filter-panel") await page.getByRole("button", { name: /Filters/ }).click();
        if (task.id === "accessible-modal")
          await page.getByRole("button", { name: "Request review" }).click();
        if (task.id === "svg-canvas")
          await page.getByRole("button", { name: "Blue shape" }).click();
        await page.screenshot({
          path: path.join(screenshotDir, `${task.id}-${variant}-${viewport.name}.png`),
          fullPage: false,
          animations: "disabled",
        });
      }
    });
  }
}
