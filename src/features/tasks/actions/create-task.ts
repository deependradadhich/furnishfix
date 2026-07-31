"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { createTask } from "@/server/task/service";
import { createTaskSchema, type CreateTaskInput } from "@/features/tasks/validations/create";

export async function createTaskAction(input: CreateTaskInput) {
  const data = createTaskSchema.parse(input);
  const { session, membership } = await requireProjectPermission("task.create", data.projectId);

  const task = await createTask(membership.organizationId, session.user.id, data);

  revalidatePath(`/projects/${data.projectId}`);
  revalidatePath(`/projects/${data.projectId}/tasks`);
  if (data.roomId) revalidatePath(`/projects/${data.projectId}/rooms/${data.roomId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true as const, taskId: task.id };
}
