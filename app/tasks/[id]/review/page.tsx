import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ReviewClient } from "@/components/ReviewClient";
import { getTask } from "@/lib/tasks";
import { getReport } from "@/lib/report";

export const dynamic = "force-dynamic";
export default async function Review({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = getTask(id);
  if (!task) notFound();
  return (
    <AppShell title="Review" section={task.title}>
      <ReviewClient task={task} report={getReport()} />
    </AppShell>
  );
}
