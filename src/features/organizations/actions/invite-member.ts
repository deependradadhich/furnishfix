"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyPermission } from "@/server/auth/session";
import { inviteMember, revokeInvitation, removeMember, updateMemberRole } from "@/server/organization/service";
import { inviteMemberSchema } from "@/features/organizations/validations/invite-member";

export async function inviteMemberAction(input: { email: string; companyRoleId: string }) {
  const { session, membership } = await requireCompanyPermission("employee.manage");
  const data = inviteMemberSchema.parse(input);

  const invitation = await inviteMember({
    organizationId: membership.organizationId,
    email: data.email,
    companyRoleId: data.companyRoleId,
    invitedById: session.user.id,
  });

  revalidatePath("/settings");
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitation.token}`;
  return { success: true as const, inviteUrl };
}

export async function revokeInvitationAction(invitationId: string) {
  const { membership } = await requireCompanyPermission("employee.manage");
  await revokeInvitation(membership.organizationId, invitationId);
  revalidatePath("/settings");
}

export async function updateMemberRoleAction(memberId: string, companyRoleId: string) {
  const { membership } = await requireCompanyPermission("employee.manage");
  await updateMemberRole(membership.organizationId, memberId, companyRoleId);
  revalidatePath("/settings");
}

export async function removeMemberAction(memberId: string) {
  const { membership } = await requireCompanyPermission("employee.manage");
  await removeMember(membership.organizationId, memberId);
  revalidatePath("/settings");
}
