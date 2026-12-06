import fs from "node:fs";
import path from "node:path";

export type CheckResult = { criterionId: string; status: "pass" | "fail" | "manual"; evidence: string; screenshot?: string };
export type Run = { taskId: string; fixtureId: string; candidate: string; gitCommit: string; browser: string; viewports: { name: string; width: number; height: number }[]; results: CheckResult[] };
export type Report = { version: number; generatedAt: string; runs: Run[] };
export function getReport(): Report | null {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "artifacts", "v1", "report.json"), "utf8")) as Report; }
  catch { return null; }
}
