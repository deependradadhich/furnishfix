"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { createPayment, updatePayment, markPaymentPaid, deletePayment } from "@/server/payment/service";
import {
  createPaymentSchema,
  updatePaymentSchema,
  type CreatePaymentInput,
  type UpdatePaymentInput,
} from "@/features/payments/validations/payment";

export async function createPaymentAction(projectId: string, input: CreatePaymentInput) {
  const { session, membership } = await requireProjectPermission("payment.manage", projectId);
  const data = createPaymentSchema.parse(input);
  await createPayment(membership.organizationId, projectId, session.user.id, data);
  revalidatePath(`/projects/${projectId}/payments`);
  return { success: true as const };
}

export async function updatePaymentAction(projectId: string, paymentId: string, input: UpdatePaymentInput) {
  const { membership } = await requireProjectPermission("payment.manage", projectId);
  const data = updatePaymentSchema.parse(input);
  await updatePayment(membership.organizationId, paymentId, data);
  revalidatePath(`/projects/${projectId}/payments`);
  return { success: true as const };
}

export async function markPaymentPaidAction(projectId: string, paymentId: string) {
  const { membership } = await requireProjectPermission("payment.manage", projectId);
  await markPaymentPaid(membership.organizationId, paymentId);
  revalidatePath(`/projects/${projectId}/payments`);
  return { success: true as const };
}

export async function deletePaymentAction(projectId: string, paymentId: string) {
  const { membership } = await requireProjectPermission("payment.manage", projectId);
  await deletePayment(membership.organizationId, paymentId);
  revalidatePath(`/projects/${projectId}/payments`);
  return { success: true as const };
}
