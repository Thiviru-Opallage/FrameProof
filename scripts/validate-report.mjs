import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const reportPath = path.join(root, "public", "artifacts", "v1", "report.json");
const tasks = JSON.parse(
  fs.readFileSync(path.join(root, "fixtures", "v1", "tasks.json"), "utf8"),
).tasks;
const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const issues = [];
const assert = (condition, message) => {
  if (!condition) issues.push(message);
};

assert(report.version === 1, "Report schema version must be 1");
assert(report.suiteStatus === "passed", `Suite status is ${report.suiteStatus ?? "missing"}`);
assert(
  Array.isArray(report.runs) && report.runs.length === tasks.length * 2,
  "Report must include one reference and candidate run for every task",
);

for (const task of tasks) {
  for (const variant of ["reference", "candidate"]) {
    const run = report.runs?.find((item) => item.taskId === task.id && item.candidate === variant);
    assert(run, `${task.id}/${variant}: run is missing`);
    if (!run) continue;
    const fixtureId = variant === "reference" ? task.referenceFixtureId : task.candidateFixtureId;
    assert(run.fixtureId === fixtureId, `${task.id}/${variant}: fixture ID does not match`);
    assert(
      run.gitCommit && run.gitCommit !== "unavailable",
      `${task.id}/${variant}: Git commit is missing`,
    );

    for (const criterion of task.criteria) {
      const matches = run.results?.filter((item) => item.criterionId === criterion.id) ?? [];
      assert(
        matches.length === 1,
        `${task.id}/${variant}/${criterion.id}: result must occur exactly once`,
      );
      if (matches.length !== 1) continue;
      const expected =
        criterion.kind === "visual"
          ? "manual"
          : variant === "reference"
            ? "pass"
            : criterion.candidateExpected;
      assert(
        matches[0].status === expected,
        `${task.id}/${variant}/${criterion.id}: expected ${expected}, got ${matches[0].status}`,
      );
      assert(
        typeof matches[0].evidence === "string" && matches[0].evidence.trim(),
        `${task.id}/${variant}/${criterion.id}: evidence is missing`,
      );
    }

    for (const viewport of task.viewports) {
      const screenshot = path.join(
        root,
        "public",
        "artifacts",
        "v1",
        "screenshots",
        `${task.id}-${variant}-${viewport.name}.png`,
      );
      assert(
        fs.existsSync(screenshot),
        `${task.id}/${variant}/${viewport.name}: screenshot is missing`,
      );
      if (fs.existsSync(screenshot)) {
        const header = fs.readFileSync(screenshot).subarray(0, 8).toString("hex");
        assert(
          header === "89504e470d0a1a0a",
          `${task.id}/${variant}/${viewport.name}: screenshot is not a PNG`,
        );
      }
    }
  }
}

if (issues.length) {
  for (const issue of issues) console.error(`- ${issue}`);
  process.exit(1);
}
console.log(`Validated ${report.runs.length} runs and ${tasks.length * 2 * 2} viewport captures`);
