"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import { getTaskProjectId } from "@/server/task/service";
import { addTaskComment } from "@/server/comment/service";
import { createCommentSchema, type CreateCommentInput } from "@/features/tasks/validations/comment";

export async function addCommentAction(input: CreateCommentInput) {
  const data = createCommentSchema.parse(input);

  const projectId = await getTaskProjectId(data.taskId);
  if (!projectId) notFound();

  const { session } = await requireProjectPermission("task.view", projectId);

  const comment = await addTaskComment({
    taskId: data.taskId,
    authorId: session.user.id,
    body: data.body,
    parentId: data.parentId,
  });

  revalidatePath("/tasks");
  return comment;
}
