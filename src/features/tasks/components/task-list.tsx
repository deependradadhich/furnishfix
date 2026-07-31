"use client";

import { useMemo, useState } from "react";
import { ListChecks } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { TaskCard, type TaskCardData } from "@/features/tasks/components/task-card";
import { TaskDetailDrawer } from "@/features/tasks/components/task-detail-drawer";

const GROUPS: { key: string; label: string }[] = [
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "TODO", label: "To Do" },
  { key: "COMPLETED", label: "Completed" },
];

export function TaskList({ tasks }: { tasks: TaskCardData[] }) {
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, TaskCardData[]>();
    for (const group of GROUPS) map.set(group.key, []);
    for (const task of tasks) {
      const key = map.has(task.status) ? task.status : "TODO";
      map.get(key)!.push(task);
    }
    return map;
  }, [tasks]);

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={<ListChecks className="size-6" />}
        title="All caught up!"
        description="No tasks yet for this project. Everything assigned here will show up as a card you can track."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {GROUPS.map((group) => {
        const groupTasks = grouped.get(group.key) ?? [];
        if (groupTasks.length === 0) return null;
        return (
          <div key={group.key} className="flex flex-col gap-3">
            <h3 className="text-small font-semibold uppercase tracking-wide text-ink-muted">
              {group.label} · {groupTasks.length}
            </h3>
            <div className="flex flex-col gap-2">
              {groupTasks.map((task) => (
                <TaskCard key={task.id} task={task} onOpen={setOpenTaskId} />
              ))}
            </div>
          </div>
        );
      })}

      <TaskDetailDrawer taskId={openTaskId} onClose={() => setOpenTaskId(null)} />
    </div>
  );
}
