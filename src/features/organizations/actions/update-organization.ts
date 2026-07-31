"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyPermission } from "@/server/auth/session";
import { updateOrganizationName } from "@/server/organization/service";
import { updateOrganizationSchema } from "@/features/organizations/validations/update-organization";

export async function updateOrganizationAction(input: { name: string }) {
  const { membership } = await requireCompanyPermission("settings.manage");
  const data = updateOrganizationSchema.parse(input);

  await updateOrganizationName(membership.organizationId, data.name);
  revalidatePath("/settings");
  return { success: true as const };
}
