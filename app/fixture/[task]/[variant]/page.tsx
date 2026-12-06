import { notFound } from "next/navigation";
import { getTask } from "@/lib/tasks";
import { FilterFixture } from "@/components/fixtures/FilterFixture";
import { ModalFixture } from "@/components/fixtures/ModalFixture";
import { SvgFixture } from "@/components/fixtures/SvgFixture";

export default async function FixturePage({
  params,
}: {
  params: Promise<{ task: string; variant: string }>;
}) {
  const { task, variant } = await params;
  if (!getTask(task) || !["reference", "candidate"].includes(variant)) notFound();
  const flawed = variant === "candidate";
  return (
    <main className="fixture-page">
      <header className="fixture-topline">
        <span>FrameProof / Fixture</span>
        <span>
          {task.replaceAll("-", " ")} · {variant}
        </span>
      </header>
      {task === "filter-panel" ? (
        <FilterFixture flawed={flawed} />
      ) : task === "accessible-modal" ? (
        <ModalFixture flawed={flawed} />
      ) : (
        <SvgFixture flawed={flawed} />
      )}
    </main>
  );
}
