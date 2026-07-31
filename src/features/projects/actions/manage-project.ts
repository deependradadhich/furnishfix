"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import {
  archiveProject,
  unarchiveProject,
  deleteProject,
  duplicateProject,
} from "@/server/project/service";
import { deleteProjectSchema } from "@/features/projects/validations/delete";

export async function archiveProjectAction(projectId: string) {
  const { membership } = await requireProjectPermission("project.update", projectId);
  await archiveProject(membership.organizationId, projectId);
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
}

export async function unarchiveProjectAction(projectId: string) {
  const { membership } = await requireProjectPermission("project.update", projectId);
  await unarchiveProject(membership.organizationId, projectId);
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
}

export async function duplicateProjectAction(projectId: string) {
  const { membership } = await requireProjectPermission("project.update", projectId);
  const copy = await duplicateProject(membership.organizationId, projectId);
  revalidatePath("/projects");
  redirect(`/projects/${copy.id}`);
}

export async function deleteProjectAction(input: { projectId: string; confirmName: string; projectName: string }) {
  const data = deleteProjectSchema.parse(input);
  const { membership } = await requireProjectPermission("project.delete", data.projectId);

  if (data.confirmName !== input.projectName) {
    throw new Error("Project name doesn't match.");
  }

  await deleteProject(membership.organizationId, data.projectId);
  revalidatePath("/projects");
  redirect("/projects");
}
