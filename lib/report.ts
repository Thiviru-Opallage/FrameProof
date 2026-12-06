import fs from "node:fs";
import path from "node:path";
import { tasks } from "./tasks";

export type CheckStatus = "pass" | "fail" | "manual" | "error" | "not_run";
export type CheckResult = {
  criterionId: string;
  status: CheckStatus;
  evidence: string;
  screenshot?: string;
};
export type Run = {
  taskId: string;
  fixtureId: string;
  candidate: "reference" | "candidate";
  gitCommit: string;
  browser: string;
  viewports: { name: string; width: number; height: number }[];
  results: CheckResult[];
};
export type Report = {
  version: 1;
  generatedAt: string;
  suiteStatus?: string;
  sourceDirty?: boolean;
  runs: Run[];
};
export type LoadedReport = Report & {
  assetBaseUrl: string;
  source: "local" | "sample";
};

const statuses = new Set<CheckStatus>(["pass", "fail", "manual", "error", "not_run"]);

function isReport(value: unknown): value is Report {
  if (!value || typeof value !== "object") return false;
  const report = value as Partial<Report>;
  if (report.version !== 1 || !report.generatedAt || !Array.isArray(report.runs)) return false;
  if (Number.isNaN(Date.parse(report.generatedAt))) return false;
  if (report.runs.length !== tasks.length * 2) return false;
  return tasks.every((task) =>
    (["reference", "candidate"] as const).every((variant) => {
      const run = report.runs?.find(
        (item) => item.taskId === task.id && item.candidate === variant,
      );
      if (!run || !Array.isArray(run.results)) return false;
      const fixtureId = variant === "reference" ? task.referenceFixtureId : task.candidateFixtureId;
      if (run.fixtureId !== fixtureId || typeof run.gitCommit !== "string") return false;
      return task.criteria.every((criterion) => {
        const matching = run.results.filter((item) => item.criterionId === criterion.id);
        return (
          matching.length === 1 &&
          statuses.has(matching[0].status) &&
          typeof matching[0].evidence === "string"
        );
      });
    }),
  );
}

function readReport(file: string, source: LoadedReport["source"], assetBaseUrl: string) {
  try {
    const data: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
    return isReport(data) ? { ...data, source, assetBaseUrl } : null;
  } catch {
    return null;
  }
}

export function getReport(): LoadedReport | null {
  const root = process.cwd();
  return (
    readReport(path.join(root, "public/artifacts/v1/report.json"), "local", "/artifacts/v1") ??
    readReport(path.join(root, "public/evidence/v1/report.json"), "sample", "/evidence/v1")
  );
}
