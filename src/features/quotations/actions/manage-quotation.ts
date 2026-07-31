"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import {
  createQuotation,
  updateQuotation,
  deleteQuotation,
  addLineItem,
  updateLineItem,
  deleteLineItem,
} from "@/server/quotation/service";
import {
  createQuotationSchema,
  updateQuotationSchema,
  lineItemSchema,
  type CreateQuotationInput,
  type UpdateQuotationInput,
  type LineItemInput,
} from "@/features/quotations/validations/quotation";

export async function createQuotationAction(projectId: string, input: CreateQuotationInput) {
  const { session, membership } = await requireProjectPermission("quotation.create", projectId);
  const data = createQuotationSchema.parse(input);
  const quotation = await createQuotation(membership.organizationId, projectId, session.user.id, data.title);
  revalidatePath(`/projects/${projectId}/quotations`);
  redirect(`/projects/${projectId}/quotations/${quotation.id}`);
}

export async function updateQuotationAction(projectId: string, quotationId: string, input: UpdateQuotationInput) {
  // Sending a quotation to the client is a distinct, more sensitive action than editing its draft.
  const permission = input.status === "SENT" ? "quotation.send" : "quotation.update";
  const { membership } = await requireProjectPermission(permission, projectId);
  const data = updateQuotationSchema.parse(input);
  await updateQuotation(membership.organizationId, quotationId, data);
  revalidatePath(`/projects/${projectId}/quotations`);
  revalidatePath(`/projects/${projectId}/quotations/${quotationId}`);
  return { success: true as const };
}

export async function deleteQuotationAction(projectId: string, quotationId: string) {
  const { membership } = await requireProjectPermission("quotation.delete", projectId);
  await deleteQuotation(membership.organizationId, quotationId);
  revalidatePath(`/projects/${projectId}/quotations`);
  redirect(`/projects/${projectId}/quotations`);
}

export async function addLineItemAction(projectId: string, quotationId: string, input: LineItemInput) {
  const { membership } = await requireProjectPermission("quotation.update", projectId);
  const data = lineItemSchema.parse(input);
  await addLineItem(membership.organizationId, quotationId, data);
  revalidatePath(`/projects/${projectId}/quotations/${quotationId}`);
  return { success: true as const };
}

export async function updateLineItemAction(
  projectId: string,
  quotationId: string,
  lineItemId: string,
  input: LineItemInput,
) {
  const { membership } = await requireProjectPermission("quotation.update", projectId);
  const data = lineItemSchema.parse(input);
  await updateLineItem(membership.organizationId, lineItemId, data);
  revalidatePath(`/projects/${projectId}/quotations/${quotationId}`);
  return { success: true as const };
}

export async function deleteLineItemAction(projectId: string, quotationId: string, lineItemId: string) {
  const { membership } = await requireProjectPermission("quotation.update", projectId);
  await deleteLineItem(membership.organizationId, lineItemId);
  revalidatePath(`/projects/${projectId}/quotations/${quotationId}`);
  return { success: true as const };
}
