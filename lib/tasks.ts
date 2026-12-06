import data from "@/fixtures/v1/tasks.json";

export type Criterion = {
  id: string;
  label: string;
  kind: "behavior" | "visual";
  manual?: boolean;
  candidateExpected: "pass" | "fail" | "manual";
};
export type Task = {
  id: string;
  title: string;
  category: string;
  summary: string;
  mockup: string;
  referenceFixtureId: string;
  candidateFixtureId: string;
  viewports: { name: string; width: number; height: number }[];
  workflow: string[];
  criteria: Criterion[];
};
export const tasks = data.tasks as Task[];
export const getTask = (id: string) => tasks.find((task) => task.id === id);
