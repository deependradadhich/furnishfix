"use client";

import { useTransition } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { toggleTaskCompleteAction } from "@/features/tasks/actions/manage-task";
import { toast } from "@/stores/toast-store";
import type { TaskStatus } from "@/generated/prisma/enums";

export function TaskStatusCheckbox({
  taskId,
  status,
  projectId,
  roomId,
}: {
  taskId: string;
  status: TaskStatus;
  projectId: string;
  roomId?: string | null;
}) {
  const [isPending, startTransition] = useTransition();
  const completed = status === "COMPLETED";

  function toggle() {
    const nextStatus = completed ? "TODO" : "COMPLETED";
    startTransition(async () => {
      try {
        await toggleTaskCompleteAction(taskId, { projectId, roomId }, nextStatus);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Couldn't update task",
          "You may not have permission to complete this task.",
        );
      }
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isPending}
      aria-pressed={completed}
      aria-label={completed ? "Mark as incomplete" : "Mark as complete"}
      className={cn(
        "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-[6px] border transition-colors disabled:opacity-50",
        completed
          ? "border-success bg-success text-white"
          : "border-border bg-surface hover:border-primary/50",
      )}
    >
      {completed && <Check className="size-3" strokeWidth={3} />}
    </button>
  );
}
