import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getTask } from "@/lib/tasks";

export default async function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = getTask(id);
  if (!task) notFound();
  return (
    <AppShell title={task.title}>
      <div className="page-head">
        <div>
          <Link href="/" className="button-quiet" style={{ paddingLeft: 0, marginBottom: 12 }}>
            <ArrowLeft /> All tasks
          </Link>
          <h1>{task.title}</h1>
          <p>{task.summary}</p>
        </div>
        <Link className="button-primary" href={`/tasks/${id}/review`}>
          View review <ArrowUpRight />
        </Link>
      </div>
      <div className="detail-layout">
        <div>
          <section className="content-card">
            <h2>Target mockup</h2>
            <div className="mockup-frame">
              <Image
                src={task.mockup}
                alt={`${task.title} mockup`}
                width={1000}
                height={610}
                unoptimized
              />
            </div>
          </section>
          <section className="content-card">
            <h2>Acceptance criteria</h2>
            <div className="criteria-list">
              {task.criteria.map((criterion) => (
                <div className="criterion-row" key={criterion.id}>
                  <Check />
                  <div>
                    <strong>{criterion.label}</strong>
                    <span>
                      {criterion.manual ? "Human visual review" : "Automated behavior check"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div>
          <section className="content-card">
            <h2>User workflow</h2>
            <ol className="workflow-list">
              {task.workflow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          <section className="content-card">
            <h2>Viewports</h2>
            <div className="viewport-list">
              {task.viewports.map((viewport) => (
                <span className="viewport-chip" key={viewport.name}>
                  {viewport.name} · {viewport.width} × {viewport.height}
                </span>
              ))}
            </div>
          </section>
          <section className="content-card">
            <h2>Run the checks</h2>
            <p style={{ color: "#748074", fontSize: 13 }}>
              Run the full quality gate from a fresh clone. Reports and screenshots are written to
              <code> public/artifacts/v1</code> and remain out of Git.
            </p>
            <div className="code-block">node scripts/reproduce.mjs</div>
          </section>
          <section className="content-card">
            <h2>Fixture pair</h2>
            <p className="run-meta">
              {task.referenceFixtureId}
              <br />
              {task.candidateFixtureId}
            </p>
            <div className="detail-actions">
              <Link className="button-secondary" href={`/fixture/${id}/reference`}>
                Reference <ArrowUpRight />
              </Link>
              <Link className="button-secondary" href={`/fixture/${id}/candidate`}>
                Candidate <ArrowUpRight />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
