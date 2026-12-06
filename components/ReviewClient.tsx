"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Download, X } from "lucide-react";
import type { Task } from "@/lib/tasks";
import type { CheckStatus, LoadedReport } from "@/lib/report";

function ResultIcon({ status }: { status?: CheckStatus }) {
  const tone = status === "fail" || status === "error" ? "fail" : status === "pass" ? "" : "manual";
  return (
    <div className={`result-icon ${tone}`} aria-hidden="true">
      {status === "pass" ? <Check size={12} /> : tone === "fail" ? <X size={12} /> : "·"}
    </div>
  );
}

export function ReviewClient({ task, report }: { task: Task; report: LoadedReport | null }) {
  const [viewport, setViewport] = useState(task.viewports[0].name);
  const [draft, setDraft] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const reference = report?.runs.find(
    (run) => run.taskId === task.id && run.candidate === "reference",
  );
  const candidate = report?.runs.find(
    (run) => run.taskId === task.id && run.candidate === "candidate",
  );
  const noteKey = `frameproof-note-${task.id}-${candidate?.gitCommit ?? "sample"}`;
  const failCount = candidate?.results.filter((result) => result.status === "fail").length ?? 0;
  const storedNote = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return (
          localStorage.getItem(noteKey) ?? localStorage.getItem(`frameproof-note-${task.id}`) ?? ""
        );
      } catch {
        return "";
      }
    },
    () => "",
  );
  const note = draft ?? storedNote;

  const shot = (variant: "reference" | "candidate") =>
    `${report?.assetBaseUrl}/screenshots/${task.id}-${variant}-${viewport}.png`;

  const saveNote = () => {
    try {
      localStorage.setItem(noteKey, note);
      setMessage("Saved in this browser");
    } catch {
      setMessage("This browser could not save the note. Export a copy instead");
    }
  };

  const exportNote = () => {
    const data = {
      taskId: task.id,
      fixtureId: candidate?.fixtureId ?? null,
      gitCommit: candidate?.gitCommit ?? null,
      runGeneratedAt: report?.generatedAt ?? null,
      reviewedAt: new Date().toISOString(),
      note,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${task.id}-review-note.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{task.title} review</h1>
          <p>
            {report
              ? `${failCount} candidate criterion ${failCount === 1 ? "failure" : "failures"} · ${report.source === "sample" ? "Published sample evidence" : "Local run evidence"}`
              : "Run the suite to generate evidence and screenshots"}
          </p>
        </div>
        <Link className="button-secondary" href={`/tasks/${task.id}`}>
          Task brief <ArrowUpRight />
        </Link>
      </div>

      {report?.suiteStatus && report.suiteStatus !== "passed" && (
        <div className="run-alert" role="alert">
          This run did not complete successfully. Review any error or missing checks before using
          its results.
        </div>
      )}

      <div className="review-grid">
        <div>
          <section className="content-card">
            <div className="section-head" style={{ margin: "0 0 10px" }}>
              <h2>Visual comparison</h2>
              <span>Same viewport · fixed browser settings</span>
            </div>
            <div className="review-tabs" role="group" aria-label="Comparison viewport">
              {task.viewports.map((size) => (
                <button
                  key={size.name}
                  className={viewport === size.name ? "active" : ""}
                  aria-pressed={viewport === size.name}
                  onClick={() => setViewport(size.name)}
                >
                  {size.name === "desktop" ? "Desktop" : "Mobile"} · {size.width} px
                </button>
              ))}
            </div>
            <div className="compare-grid">
              {(["reference", "candidate"] as const).map((variant) => (
                <div className="shot-card" key={variant}>
                  <div className="shot-head">
                    {variant === "reference" ? "Reference" : "Candidate"}
                    <span>
                      {variant === "reference" ? task.referenceFixtureId : task.candidateFixtureId}
                    </span>
                  </div>
                  {report ? (
                    <a
                      href={shot(variant)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open full ${variant} ${viewport} screenshot`}
                    >
                      <Image
                        src={shot(variant)}
                        alt={`${variant} at ${viewport} viewport`}
                        width={1440}
                        height={900}
                        unoptimized
                      />
                    </a>
                  ) : (
                    <div className="missing-shot">Run npm run check to capture this viewport</div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="content-card">
            <h2>Human review note</h2>
            <div className="review-note">
              <label htmlFor="review-note">Visual judgment and context</label>
              <textarea
                id="review-note"
                placeholder="Record observations that a behavior check cannot decide"
                value={note}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setMessage("");
                }}
              />
              <div className="detail-actions">
                <button className="button-primary" onClick={saveNote}>
                  Save note
                </button>
                <button className="button-secondary" onClick={exportNote} disabled={!note.trim()}>
                  <Download /> Export note
                </button>
              </div>
              <p className="note-help">
                Notes stay in this browser unless exported as JSON. They are separate from automated
                evidence.
              </p>
              {message && (
                <p role="status" className="note-message">
                  {message}
                </p>
              )}
            </div>
          </section>
        </div>

        <div>
          <section className="content-card">
            <h2>Criterion results</h2>
            {task.criteria.map((criterion) => {
              const ref = reference?.results.find((result) => result.criterionId === criterion.id);
              const result = candidate?.results.find((item) => item.criterionId === criterion.id);
              return (
                <div className="result-row" key={criterion.id}>
                  <ResultIcon status={result?.status} />
                  <div>
                    <strong>{criterion.label}</strong>
                    <p>{result?.evidence ?? "Awaiting run"}</p>
                    {ref && <p className="reference-status">Reference: {ref.status}</p>}
                  </div>
                </div>
              );
            })}
          </section>
          <section className="content-card">
            <h2>Run provenance</h2>
            {candidate && report ? (
              <div className="run-meta">
                Source: {report.source === "sample" ? "Published sample" : "Local run"}
                <br />
                Fixture: {candidate.fixtureId}
                <br />
                Commit: {candidate.gitCommit}
                {report.sourceDirty ? " (dirty working tree)" : ""}
                <br />
                Browser: {candidate.browser}
                <br />
                Captured: {report.generatedAt.replace("T", " ").slice(0, 16)} UTC
              </div>
            ) : (
              <div className="empty-state">
                No report is available. Run <code>npm run check</code> to produce one.
              </div>
            )}
          </section>
          <section className="content-card">
            <h2>Inspect fixtures</h2>
            <div className="detail-actions">
              <Link
                className="button-secondary"
                href={`/fixture/${task.id}/reference`}
                target="_blank"
              >
                Reference <ArrowUpRight />
              </Link>
              <Link
                className="button-secondary"
                href={`/fixture/${task.id}/candidate`}
                target="_blank"
              >
                Candidate <ArrowUpRight />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
