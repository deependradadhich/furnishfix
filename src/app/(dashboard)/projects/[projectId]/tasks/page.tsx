import { requireOrgMember } from "@/server/auth/session";
import { getTasksByProject } from "@/server/task/service";
import { getRoomsByProject } from "@/server/room/service";
import { getOrganizationMembersLite } from "@/server/organization/service";
import { TaskList } from "@/features/tasks/components/task-list";
import { CreateTaskDialog } from "@/features/tasks/components/create-task-dialog";

export default async function ProjectTasksPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { membership } = await requireOrgMember();

  const [tasks, rooms, members] = await Promise.all([
    getTasksByProject(membership.organizationId, projectId),
    getRoomsByProject(membership.organizationId, projectId),
    getOrganizationMembersLite(membership.organizationId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <CreateTaskDialog
          projectId={projectId}
          rooms={rooms.map((r) => ({ id: r.id, name: r.name }))}
          members={members}
        />
      </div>
      <TaskList tasks={tasks} />
    </div>
  );
}
