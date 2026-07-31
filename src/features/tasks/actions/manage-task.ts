"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { updateTask, deleteTask } from "@/server/task/service";
import { updateTaskSchema, type UpdateTaskInput } from "@/features/tasks/validations/update";

function revalidateTaskPaths(projectId: string, roomId?: string | null) {
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/tasks`);
  if (roomId) revalidatePath(`/projects/${projectId}/rooms/${roomId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function updateTaskAction(
  taskId: string,
  context: { projectId: string; roomId?: string | null },
  input: UpdateTaskInput,
) {
  const { membership } = await requireProjectPermission("task.update", context.projectId);
  const data = updateTaskSchema.parse(input);

  await updateTask(membership.organizationId, taskId, data);
  revalidateTaskPaths(context.projectId, context.roomId);
  return { success: true as const };
}

/**
 * Toggling the completion checkbox is narrower than a full task edit — roles
 * like Designer have `task.complete` without `task.update`, so this checks
 * the narrower permission rather than reusing updateTaskAction's.
 */
export async function toggleTaskCompleteAction(
  taskId: string,
  context: { projectId: string; roomId?: string | null },
  status: "TODO" | "COMPLETED",
) {
  const { membership } = await requireProjectPermission("task.complete", context.projectId);
  await updateTask(membership.organizationId, taskId, { status });
  revalidateTaskPaths(context.projectId, context.roomId);
  return { success: true as const };
}

export async function deleteTaskAction(
  taskId: string,
  context: { projectId: string; roomId?: string | null },
) {
  const { membership } = await requireProjectPermission("task.delete", context.projectId);
  await deleteTask(membership.organizationId, taskId);
  revalidateTaskPaths(context.projectId, context.roomId);
  return { success: true as const };
}
