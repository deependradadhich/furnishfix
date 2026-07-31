"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { createApproval, decideApproval, deleteApproval } from "@/server/approval/service";
import {
  createApprovalSchema,
  decideApprovalSchema,
  type CreateApprovalInput,
  type DecideApprovalInput,
} from "@/features/approvals/validations/approval";

export async function requestApprovalAction(
  projectId: string,
  input: CreateApprovalInput,
  revalidateQuotationId?: string,
) {
  const { session, membership } = await requireProjectPermission("approval.create", projectId);
  const data = createApprovalSchema.parse(input);
  await createApproval(membership.organizationId, projectId, session.user.id, data);
  if (revalidateQuotationId) {
    revalidatePath(`/projects/${projectId}/quotations/${revalidateQuotationId}`);
  }
  return { success: true as const };
}

export async function decideApprovalAction(
  projectId: string,
  approvalId: string,
  input: DecideApprovalInput,
  revalidateQuotationId?: string,
) {
  const { session, membership } = await requireProjectPermission("approval.decide", projectId);
  const data = decideApprovalSchema.parse(input);
  await decideApproval(membership.organizationId, approvalId, session.user.id, data.status);
  if (revalidateQuotationId) {
    revalidatePath(`/projects/${projectId}/quotations/${revalidateQuotationId}`);
  }
  return { success: true as const };
}

export async function deleteApprovalAction(projectId: string, approvalId: string, revalidateQuotationId?: string) {
  const { membership } = await requireProjectPermission("approval.decide", projectId);
  await deleteApproval(membership.organizationId, approvalId);
  if (revalidateQuotationId) {
    revalidatePath(`/projects/${projectId}/quotations/${revalidateQuotationId}`);
  }
  return { success: true as const };
}
