"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import {
  addProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
} from "@/server/project/member-service";
import { inviteProjectMember } from "@/server/organization/service";
import { addProjectMemberSchema, type AddProjectMemberInput } from "@/features/projects/validations/team";
import {
  inviteProjectMemberSchema,
  type InviteProjectMemberInput,
} from "@/features/projects/validations/invite-external";

export async function inviteProjectMemberAction(projectId: string, input: InviteProjectMemberInput) {
  const { session, membership } = await requireProjectPermission("project.manageTeam", projectId);
  const data = inviteProjectMemberSchema.parse(input);

  const invitation = await inviteProjectMember({
    organizationId: membership.organizationId,
    projectId,
    email: data.email,
    projectRoleId: data.projectRoleId,
    invitedById: session.user.id,
  });

  revalidatePath(`/projects/${projectId}/team`);
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitation.token}`;
  return { success: true as const, inviteUrl };
}

export async function addProjectMemberAction(projectId: string, input: AddProjectMemberInput) {
  const { session, membership } = await requireProjectPermission("project.manageTeam", projectId);
  const data = addProjectMemberSchema.parse(input);

  await addProjectMember({
    projectId,
    organizationId: membership.organizationId,
    userId: data.userId,
    projectRoleId: data.projectRoleId,
    invitedById: session.user.id,
  });

  revalidatePath(`/projects/${projectId}/team`);
  return { success: true as const };
}

export async function updateProjectMemberRoleAction(projectId: string, memberId: string, projectRoleId: string) {
  const { membership } = await requireProjectPermission("project.manageTeam", projectId);
  await updateProjectMemberRole(projectId, memberId, membership.organizationId, projectRoleId);
  revalidatePath(`/projects/${projectId}/team`);
  return { success: true as const };
}

export async function removeProjectMemberAction(projectId: string, memberId: string) {
  await requireProjectPermission("project.manageTeam", projectId);
  await removeProjectMember(projectId, memberId);
  revalidatePath(`/projects/${projectId}/team`);
  return { success: true as const };
}
