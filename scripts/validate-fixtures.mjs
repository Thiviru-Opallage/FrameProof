import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const file = path.join(root, "fixtures", "v1", "tasks.json");
const issues = [];
const assert = (condition, message) => {
  if (!condition) issues.push(message);
};

const data = JSON.parse(fs.readFileSync(file, "utf8"));
assert(data.version === 1, "Fixture schema version must be 1");
assert(Array.isArray(data.tasks) && data.tasks.length > 0, "At least one task is required");

const taskIds = new Set();
const fixtureIds = new Set();
for (const task of data.tasks ?? []) {
  assert(typeof task.id === "string" && /^[a-z0-9-]+$/.test(task.id), "Task ID is invalid");
  assert(!taskIds.has(task.id), `Duplicate task ID: ${task.id}`);
  taskIds.add(task.id);
  assert(typeof task.title === "string" && task.title.trim(), `${task.id}: title is required`);
  assert(
    typeof task.summary === "string" && task.summary.trim(),
    `${task.id}: summary is required`,
  );
  assert(
    Array.isArray(task.workflow) && task.workflow.length > 0,
    `${task.id}: workflow is required`,
  );

  for (const fixtureId of [task.referenceFixtureId, task.candidateFixtureId]) {
    assert(
      typeof fixtureId === "string" && fixtureId.startsWith(`${task.id}-`),
      `${task.id}: fixture ID is invalid`,
    );
    assert(!fixtureIds.has(fixtureId), `Duplicate fixture ID: ${fixtureId}`);
    fixtureIds.add(fixtureId);
  }

  const mockup = path.resolve(root, "public", `.${task.mockup}`);
  assert(
    mockup.startsWith(path.resolve(root, "public") + path.sep),
    `${task.id}: mockup escapes public directory`,
  );
  assert(fs.existsSync(mockup), `${task.id}: mockup file is missing`);

  const viewportNames = new Set();
  assert(
    Array.isArray(task.viewports) && task.viewports.length > 0,
    `${task.id}: viewport is required`,
  );
  for (const viewport of task.viewports ?? []) {
    assert(!viewportNames.has(viewport.name), `${task.id}: duplicate viewport ${viewport.name}`);
    viewportNames.add(viewport.name);
    assert(
      Number.isInteger(viewport.width) && viewport.width >= 320 && viewport.width <= 3840,
      `${task.id}: invalid viewport width`,
    );
    assert(
      Number.isInteger(viewport.height) && viewport.height >= 480 && viewport.height <= 2160,
      `${task.id}: invalid viewport height`,
    );
  }

  const criterionIds = new Set();
  assert(
    Array.isArray(task.criteria) && task.criteria.length > 0,
    `${task.id}: criteria are required`,
  );
  for (const criterion of task.criteria ?? []) {
    assert(
      typeof criterion.id === "string" && /^[a-z0-9-]+$/.test(criterion.id),
      `${task.id}: invalid criterion ID`,
    );
    assert(!criterionIds.has(criterion.id), `${task.id}: duplicate criterion ${criterion.id}`);
    criterionIds.add(criterion.id);
    assert(
      typeof criterion.label === "string" && criterion.label.trim(),
      `${task.id}: criterion label is required`,
    );
    assert(
      ["behavior", "visual"].includes(criterion.kind),
      `${task.id}: criterion kind is invalid`,
    );
    assert(
      criterion.kind !== "visual" || criterion.manual === true,
      `${task.id}: visual criterion must require human review`,
    );
    assert(
      ["pass", "fail", "manual"].includes(criterion.candidateExpected),
      `${task.id}: candidate expectation is invalid`,
    );
    assert(
      criterion.kind !== "visual" || criterion.candidateExpected === "manual",
      `${task.id}: visual candidate expectation must be manual`,
    );
    assert(
      criterion.kind !== "behavior" || criterion.candidateExpected !== "manual",
      `${task.id}: behavior expectation cannot be manual`,
    );
  }
}

if (issues.length) {
  for (const issue of issues) console.error(`- ${issue}`);
  process.exit(1);
}
console.log(`Validated ${data.tasks.length} versioned tasks`);
