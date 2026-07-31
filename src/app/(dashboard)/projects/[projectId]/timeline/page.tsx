import { notFound } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getProjectById } from "@/server/project/service";
import { getTasksWithDueDates } from "@/server/task/service";
import { StagePipeline } from "@/features/timeline/components/stage-pipeline";
import { DueDateList } from "@/features/timeline/components/due-date-list";

export default async function ProjectTimelinePage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("timeline.view", projectId);

  const project = await getProjectById(membership.organizationId, projectId);
  if (!project) notFound();

  const [tasks, canEdit] = await Promise.all([
    getTasksWithDueDates(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "timeline.edit"),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <StagePipeline
        projectId={projectId}
        projectStage={project.stage}
        rooms={project.rooms.map((r) => ({ id: r.id, name: r.name, stage: r.stage }))}
        canEdit={canEdit}
      />
      <div>
        <p className="mb-3 text-h4 font-semibold text-ink">Upcoming &amp; Overdue Tasks</p>
        <DueDateList tasks={tasks} />
      </div>
    </div>
  );
}
