import { Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PriorityBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TaskPriority, TaskStatus } from "@/generated/prisma/enums";

interface TaskRow {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  room: { id: string; name: string } | null;
}

export function DueDateList({ tasks }: { tasks: TaskRow[] }) {
  if (tasks.length === 0) {
    return <p className="text-small text-ink-muted">No tasks with due dates yet.</p>;
  }

  return (
    <Card className="flex flex-col divide-y divide-border p-0">
      {tasks.map((task) => {
        const overdue = task.status !== "COMPLETED" && task.dueDate && new Date(task.dueDate) < new Date();
        return (
          <div key={task.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
            <div className="min-w-0">
              <p
                className={cn(
                  "truncate text-body font-medium text-ink",
                  task.status === "COMPLETED" && "text-ink-muted line-through",
                )}
              >
                {task.title}
              </p>
              {task.room && <p className="text-small text-ink-muted">{task.room.name}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <PriorityBadge priority={task.priority} />
              <span className={cn("flex items-center gap-1.5 text-small", overdue ? "text-danger" : "text-ink-muted")}>
                <Calendar className="size-3.5" />
                {task.dueDate && formatDate(task.dueDate)}
              </span>
            </div>
          </div>
        );
      })}
    </Card>
  );
}
