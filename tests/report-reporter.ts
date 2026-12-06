import type { FullResult, Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { tasks } from "../lib/tasks";
import type { CheckResult, Report } from "../lib/report";

type Observation = { passed: boolean; evidence: string };

export default class ReportReporter implements Reporter {
  private results = new Map<string, CheckResult>();
  private screenshots = new Map<string, "passed" | "failed">();

  onTestEnd(test: TestCase, result: TestResult) {
    const [taskId, variant, criterionId] = test.title.split(" | ");
    if (!taskId || !variant || !criterionId) return;
    const key = `${taskId}:${variant}`;

    if (criterionId === "screenshots") {
      this.screenshots.set(key, result.status === "passed" ? "passed" : "failed");
      return;
    }

    const attachment = result.attachments.find((item) => item.name === "frameproof-observation");
    let observation: Observation | null = null;
    try {
      const parsed = attachment?.body
        ? (JSON.parse(attachment.body.toString()) as Partial<Observation>)
        : attachment?.path
          ? (JSON.parse(fs.readFileSync(attachment.path, "utf8")) as Partial<Observation>)
          : null;
      if (parsed && typeof parsed.passed === "boolean" && typeof parsed.evidence === "string") {
        observation = parsed as Observation;
      }
    } catch {
      observation = null;
    }

    const evidence = observation?.evidence ?? result.errors[0]?.message ?? "Check did not complete";
    this.results.set(`${key}:${criterionId}`, {
      criterionId,
      status: observation ? (observation.passed ? "pass" : "fail") : "error",
      evidence: evidence.replace(/\u001b\[[0-9;]*m/g, "").slice(0, 400),
    });
  }

  onEnd(result: FullResult) {
    const root = path.join(process.cwd(), "public", "artifacts", "v1");
    fs.mkdirSync(root, { recursive: true });
    let commit = "unavailable";
    let sourceDirty = true;
    try {
      commit = execFileSync("git", ["-c", "safe.directory=*", "rev-parse", "--short", "HEAD"], {
        encoding: "utf8",
      }).trim();
      sourceDirty = Boolean(
        execFileSync("git", ["-c", "safe.directory=*", "status", "--porcelain"], {
          encoding: "utf8",
        }).trim(),
      );
    } catch {
      // The report remains usable outside a Git checkout, with provenance marked unavailable.
    }

    const runs: Report["runs"] = tasks.flatMap((task) =>
      (["reference", "candidate"] as const).map((variant) => {
        const key = `${task.id}:${variant}`;
        const results = task.criteria.map((criterion): CheckResult => {
          if (criterion.kind === "visual") {
            const capture = this.screenshots.get(key);
            return {
              criterionId: criterion.id,
              status: capture === "passed" ? "manual" : capture === "failed" ? "error" : "not_run",
              evidence:
                capture === "passed"
                  ? "Review the fixed desktop and mobile captures"
                  : "Screenshot capture did not complete",
              ...(capture === "passed" && {
                screenshot: `/artifacts/v1/screenshots/${task.id}-${variant}-desktop.png`,
              }),
            };
          }
          return (
            this.results.get(`${key}:${criterion.id}`) ?? {
              criterionId: criterion.id,
              status: "not_run",
              evidence: "Behavior check did not run",
            }
          );
        });
        return {
          taskId: task.id,
          fixtureId: variant === "reference" ? task.referenceFixtureId : task.candidateFixtureId,
          candidate: variant,
          gitCommit: commit,
          browser: "Chromium",
          viewports: task.viewports,
          results,
        };
      }),
    );

    const report: Report = {
      version: 1,
      generatedAt: new Date().toISOString(),
      suiteStatus: result.status,
      sourceDirty,
      runs,
    };
    const temporary = path.join(root, "report.json.tmp");
    fs.writeFileSync(temporary, `${JSON.stringify(report, null, 2)}\n`);
    fs.renameSync(temporary, path.join(root, "report.json"));
  }
}
