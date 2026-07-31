"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { updateProject } from "@/server/project/service";
import { updateProjectSchema, type UpdateProjectInput } from "@/features/projects/validations/update";

export async function updateProjectAction(projectId: string, input: UpdateProjectInput) {
  const { membership } = await requireProjectPermission("project.update", projectId);
  const data = updateProjectSchema.parse(input);

  await updateProject(membership.organizationId, projectId, data);

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  return { success: true as const };
}
