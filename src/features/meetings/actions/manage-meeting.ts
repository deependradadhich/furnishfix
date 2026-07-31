"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { createMeeting, updateMeeting, deleteMeeting } from "@/server/meeting/service";
import {
  createMeetingSchema,
  updateMeetingSchema,
  type CreateMeetingInput,
  type UpdateMeetingInput,
} from "@/features/meetings/validations/meeting";

export async function createMeetingAction(projectId: string, input: CreateMeetingInput) {
  const { session, membership } = await requireProjectPermission("meeting.manage", projectId);
  const data = createMeetingSchema.parse(input);
  await createMeeting(membership.organizationId, projectId, session.user.id, data);
  revalidatePath(`/projects/${projectId}/meetings`);
  return { success: true as const };
}

export async function updateMeetingAction(projectId: string, meetingId: string, input: UpdateMeetingInput) {
  const { membership } = await requireProjectPermission("meeting.manage", projectId);
  const data = updateMeetingSchema.parse(input);
  await updateMeeting(membership.organizationId, meetingId, data);
  revalidatePath(`/projects/${projectId}/meetings`);
  return { success: true as const };
}

export async function deleteMeetingAction(projectId: string, meetingId: string) {
  const { membership } = await requireProjectPermission("meeting.manage", projectId);
  await deleteMeeting(membership.organizationId, meetingId);
  revalidatePath(`/projects/${projectId}/meetings`);
  return { success: true as const };
}
