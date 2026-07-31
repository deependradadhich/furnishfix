import type { Metadata } from "next";
import { requireOrgMember } from "@/server/auth/session";
import { getTasksByOrganization } from "@/server/task/service";
import { TaskList } from "@/features/tasks/components/task-list";

export const metadata: Metadata = { title: "Tasks — FurnishFix" };

export default async function TasksPage() {
  const { membership } = await requireOrgMember();
  const tasks = await getTasksByOrganization(membership.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Tasks</h1>
        <p className="text-body text-ink-muted">Everything assigned across your projects.</p>
      </div>
      <TaskList tasks={tasks} />
    </div>
  );
}
