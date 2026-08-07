"use server";

import { revalidatePath } from "next/cache";
import { requirePlatformAdmin } from "@/server/auth/platform-session";
import { platformCreateOrganization, updateOrganizationStatus } from "@/server/platform/service";
import { createCompanySchema } from "@/features/companies/validations/company";
import type { OrganizationStatus } from "@/generated/prisma/enums";

export async function createCompanyAction(input: unknown) {
  const { session } = await requirePlatformAdmin();
  const data = createCompanySchema.parse(input);

  const trialDays = data.trialDays ?? 14;
  const trialStart = trialDays > 0 ? new Date() : undefined;
  const trialEnd = trialDays > 0 ? new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000) : undefined;

  const { organization, invitation } = await platformCreateOrganization({
    name: data.name,
    code: data.code || undefined,
    plan: data.plan,
    trialStart,
    trialEnd,
    companyAdminEmail: data.companyAdminEmail,
    invitedById: session.user.id,
    demoRequestId: data.demoRequestId,
  });

  revalidatePath("/super-admin");
  revalidatePath("/super-admin/companies");
  revalidatePath("/super-admin/demo-requests");

  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitation.token}`;
  return { success: true as const, organizationId: organization.id, inviteUrl };
}

export async function updateOrganizationStatusAction(organizationId: string, status: OrganizationStatus) {
  await requirePlatformAdmin();
  await updateOrganizationStatus(organizationId, status);
  revalidatePath("/super-admin/companies");
  revalidatePath(`/super-admin/companies/${organizationId}`);
}
