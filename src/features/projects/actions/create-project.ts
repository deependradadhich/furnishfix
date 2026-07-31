"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCompanyPermission } from "@/server/auth/session";
import { createProject } from "@/server/project/service";
import { createProjectSchema, type CreateProjectInput } from "@/features/projects/validations/create";

export async function createProjectAction(input: CreateProjectInput) {
  const { session, membership } = await requireCompanyPermission("project.create");
  const data = createProjectSchema.parse(input);

  const project = await createProject({
    organizationId: membership.organizationId,
    createdById: session.user.id,
    ...data,
  });

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect(`/projects/${project.id}`);
}
