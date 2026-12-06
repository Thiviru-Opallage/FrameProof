import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { tasks } from "../lib/tasks";

type Result = { criterionId: string; status: "pass" | "fail" | "manual"; evidence: string; screenshot?: string };
const knownEvidence: Record<string, string> = {
  "filter-focus-return": "Closing the drawer did not restore focus to the Filters trigger",
  "modal-dialog-role": "The dialog has no accessible name, so assistive technology cannot identify it",
  "modal-escape": "Escape did not close the dialog",
  "svg-keyboard-move": "ArrowRight did not change the selected shape's position",
  "svg-pointer-move": "Pointer dragging did not change the shape's position"
};
export default class ReportReporter implements Reporter {
  private results = new Map<string, Result[]>();
  onTestEnd(test: TestCase, result: TestResult) {
    const parts = test.title.split(" | ");
    if (parts.length !== 3 || parts[2] === "screenshots") return;
    const [taskId, variant, criterionId] = parts;
    const key = `${taskId}:${variant}`;
    const list = this.results.get(key) ?? [];
    const actualPass = result.status === "passed";
    const expected = test.expectedStatus === "failed";
    list.push({ criterionId, status: actualPass ? "pass" : "fail", evidence: actualPass ? "Behavior verified in Chromium" : (expected && knownEvidence[criterionId] ? knownEvidence[criterionId] : (result.errors[0]?.message ?? "Check failed").replace(/\u001b\[[0-9;]*m/g, "").slice(0, 320)) });
    this.results.set(key, list);
  }
  onEnd() {
    const root = path.join(process.cwd(), "public", "artifacts", "v1");
    fs.mkdirSync(root, { recursive: true });
    let commit = "working-tree";
    try { commit = execFileSync("git", ["-c", "safe.directory=*", "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(); } catch {}
    const runs = tasks.flatMap((task) => (["reference", "candidate"] as const).map((variant) => ({
      taskId: task.id,
      fixtureId: variant === "reference" ? task.referenceFixtureId : task.candidateFixtureId,
      candidate: variant,
      gitCommit: commit,
      browser: "Chromium",
      viewports: task.viewports,
      results: task.criteria.map((criterion) => {
        const found = this.results.get(`${task.id}:${variant}`)?.find((entry) => entry.criterionId === criterion.id);
        return found ?? { criterionId: criterion.id, status: "manual", evidence: "Review the desktop and mobile captures", screenshot: `/artifacts/v1/screenshots/${task.id}-${variant}-desktop.png` };
      })
    })));
    fs.writeFileSync(path.join(root, "report.json"), JSON.stringify({ version: 1, generatedAt: new Date().toISOString(), runs }, null, 2) + "\n");
  }
}
