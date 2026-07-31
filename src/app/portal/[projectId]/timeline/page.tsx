import { notFound } from "next/navigation";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getProjectById } from "@/server/project/service";
import { getTasksWithDueDates } from "@/server/task/service";
import { StagePipeline } from "@/features/timeline/components/stage-pipeline";
import { DueDateList } from "@/features/timeline/components/due-date-list";

export default async function PortalTimelinePage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalPermission("timeline.view", projectId);

  const project = await getProjectById(organizationId, projectId);
  if (!project) notFound();

  const tasks = await getTasksWithDueDates(organizationId, projectId);

  return (
    <div className="flex flex-col gap-5">
      <StagePipeline
        projectId={projectId}
        projectStage={project.stage}
        rooms={project.rooms.map((r) => ({ id: r.id, name: r.name, stage: r.stage }))}
        canEdit={false}
      />
      <div>
        <p className="mb-3 text-h4 font-semibold text-ink">Upcoming &amp; Overdue Tasks</p>
        <DueDateList tasks={tasks} />
      </div>
    </div>
  );
}
