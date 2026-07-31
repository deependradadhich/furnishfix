"use client";

import { Calendar, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PriorityBadge, TaskStatusBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { TaskStatusCheckbox } from "@/features/tasks/components/task-status-checkbox";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TaskPriority, TaskStatus } from "@/generated/prisma/enums";

export interface TaskCardData {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  projectId: string;
  room: { id: string; name: string } | null;
  project?: { id: string; name: string };
  assignee: { id: string; name: string; image: string | null } | null;
  _count: { comments: number };
}

export function TaskCard({
  task,
  onOpen,
}: {
  task: TaskCardData;
  onOpen?: (taskId: string) => void;
}) {
  const overdue =
    task.status !== "COMPLETED" && task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <Card className="flex gap-3 p-4">
      <TaskStatusCheckbox
        taskId={task.id}
        status={task.status}
        projectId={task.projectId}
        roomId={task.room?.id}
      />
      <div className="min-w-0 flex-1">
        <button
          onClick={() => onOpen?.(task.id)}
          className={cn(
            "text-left text-body font-medium text-ink hover:text-primary",
            task.status === "COMPLETED" && "text-ink-muted line-through",
          )}
        >
          {task.title}
        </button>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {task.project && (
            <span className="rounded-badge bg-background px-2 py-0.5 text-caption text-ink-muted">
              {task.project.name}
            </span>
          )}
          {task.room && (
            <span className="rounded-badge bg-background px-2 py-0.5 text-caption text-ink-muted">
              {task.room.name}
            </span>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <TaskStatusBadge status={overdue ? "OVERDUE" : task.status} />
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end justify-between gap-2">
        {task.assignee ? (
          <div className="flex items-center gap-1.5">
            <span className="text-small text-ink-secondary">{task.assignee.name}</span>
            <Avatar name={task.assignee.name} image={task.assignee.image} size="xs" />
          </div>
        ) : (
          <span className="text-small text-ink-muted">Unassigned</span>
        )}
        <div className="flex items-center gap-3 text-caption text-ink-muted">
          {task._count.comments > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare className="size-3.5" />
              {task._count.comments}
            </span>
          )}
          {task.dueDate && (
            <span className={cn("flex items-center gap-1", overdue && "text-danger")}>
              <Calendar className="size-3.5" />
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
