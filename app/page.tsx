import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { tasks } from "@/lib/tasks";
import { getReport } from "@/lib/report";

export const dynamic = "force-dynamic";
export default function Home() {
  const report = getReport();
  const filterReference = report?.runs.find(
    (run) => run.taskId === "filter-panel" && run.candidate === "reference",
  );
  const filterCandidate = report?.runs.find(
    (run) => run.taskId === "filter-panel" && run.candidate === "candidate",
  );
  const filterReferencePasses =
    filterReference?.results.filter((result) => result.status === "pass").length ?? 0;
  const filterCandidatePasses =
    filterCandidate?.results.filter((result) => result.status === "pass").length ?? 0;
  const filterFailure = filterCandidate?.results.find((result) => result.status === "fail");
  const failures =
    report?.runs
      .filter((r) => r.candidate === "candidate")
      .flatMap((r) => r.results)
      .filter((r) => r.status === "fail").length ?? 0;
  const passes =
    report?.runs
      .filter((r) => r.candidate === "reference")
      .flatMap((r) => r.results)
      .filter((r) => r.status === "pass").length ?? 0;
  return (
    <AppShell title="Overview" section="Home">
      <div className="page-head">
        <div>
          <h1>Frontend evaluations, in focus</h1>
          <p>Review a task, inspect the evidence, and see where an implementation breaks.</p>
        </div>
        <Link className="button-primary" href="/tasks/filter-panel/review">
          Open latest review <ArrowUpRight />
        </Link>
      </div>
      <div className="overview-grid">
        <section className="hero-panel">
          <div>
            <span className="hero-small">Reference and candidate · same checks</span>
            <h2>Every result has a reason you can inspect.</h2>
            <p>Behavior checks and fixed viewport captures make the difference visible.</p>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="proof-sheet reference">
              <small>Reference / 01</small>
              <strong>
                {String(filterReferencePasses).padStart(2, "0")} <span>/ 03</span>
              </strong>
              <span className="proof-detail">Checks verified</span>
            </div>
            <div className="proof-sheet candidate">
              <small>Candidate / 01</small>
              <strong>
                {String(filterCandidatePasses).padStart(2, "0")} <span>/ 03</span>
              </strong>
              <span className="proof-detail">
                {filterFailure
                  ? `${filterFailure.criterionId.replaceAll("-", " ")} failed`
                  : "No behavior failure"}
              </span>
            </div>
          </div>
        </section>
        <section className="summary-panel">
          <h3>Suite snapshot</h3>
          <div className="summary-stat">
            <span>Owned tasks</span>
            <strong>03</strong>
          </div>
          <div className="summary-stat">
            <span>Reference checks passed</span>
            <strong>{String(passes).padStart(2, "0")}</strong>
          </div>
          <div className="summary-stat">
            <span>Known candidate failures</span>
            <strong className="fail-text">{String(failures).padStart(2, "0")}</strong>
          </div>
        </section>
      </div>
      <div id="tasks" className="section-head">
        <h2>Task library</h2>
        <span>
          Version 1 · {tasks.length} tasks
          {report ? ` · ${report.source === "sample" ? "published sample" : "local run"}` : ""}
        </span>
      </div>
      <div className="task-table">
        <div className="table-row table-heading">
          <span>Task</span>
          <span>Focus</span>
          <span>Status</span>
          <span></span>
        </div>
        {tasks.map((task) => {
          const run = report?.runs.find(
            (item) => item.taskId === task.id && item.candidate === "candidate",
          );
          const incomplete = run?.results.some((result) =>
            ["error", "not_run"].includes(result.status),
          );
          const failed = run?.results.some((result) => result.status === "fail");
          const status = !run
            ? "Ready to run"
            : incomplete
              ? "Run incomplete"
              : failed
                ? "Candidate issue found"
                : "Behavior checks pass";
          return (
            <div className="table-row" key={task.id}>
              <div>
                <Link className="task-title" href={`/tasks/${task.id}`}>
                  {task.title}
                </Link>
                <span className="task-desc">{task.summary}</span>
              </div>
              <span className="meta">{task.category}</span>
              <span className={`status ${failed ? "fail" : ""}`}>{status}</span>
              <Link aria-label={`Open ${task.title}`} href={`/tasks/${task.id}`}>
                <ChevronRight />
              </Link>
            </div>
          );
        })}
      </div>
      <div className="work-flow">
        <strong>How it works</strong>
        <span className="line" />
        Task definition
        <span className="line" />
        Owned fixtures
        <span className="line" />
        Playwright checks
        <span className="line" />
        Review evidence
      </div>
    </AppShell>
  );
}
