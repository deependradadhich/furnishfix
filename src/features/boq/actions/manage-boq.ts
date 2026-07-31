"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import {
  createBoq,
  updateBoq,
  deleteBoq,
  addBoqLineItem,
  updateBoqLineItem,
  deleteBoqLineItem,
} from "@/server/boq/service";
import {
  createBoqSchema,
  updateBoqSchema,
  boqLineItemSchema,
  type CreateBoqInput,
  type UpdateBoqInput,
  type BoqLineItemInput,
} from "@/features/boq/validations/boq";

export async function createBoqAction(projectId: string, input: CreateBoqInput) {
  const { session, membership } = await requireProjectPermission("boq.edit", projectId);
  const data = createBoqSchema.parse(input);
  const boq = await createBoq(membership.organizationId, projectId, session.user.id, data.title);
  revalidatePath(`/projects/${projectId}/boq`);
  redirect(`/projects/${projectId}/boq/${boq.id}`);
}

export async function updateBoqAction(projectId: string, boqId: string, input: UpdateBoqInput) {
  const { membership } = await requireProjectPermission("boq.edit", projectId);
  const data = updateBoqSchema.parse(input);
  await updateBoq(membership.organizationId, boqId, data);
  revalidatePath(`/projects/${projectId}/boq`);
  revalidatePath(`/projects/${projectId}/boq/${boqId}`);
  return { success: true as const };
}

export async function deleteBoqAction(projectId: string, boqId: string) {
  const { membership } = await requireProjectPermission("boq.edit", projectId);
  await deleteBoq(membership.organizationId, boqId);
  revalidatePath(`/projects/${projectId}/boq`);
  redirect(`/projects/${projectId}/boq`);
}

export async function addBoqLineItemAction(projectId: string, boqId: string, input: BoqLineItemInput) {
  const { membership } = await requireProjectPermission("boq.edit", projectId);
  const data = boqLineItemSchema.parse(input);
  await addBoqLineItem(membership.organizationId, boqId, data);
  revalidatePath(`/projects/${projectId}/boq/${boqId}`);
  return { success: true as const };
}

export async function updateBoqLineItemAction(
  projectId: string,
  boqId: string,
  lineItemId: string,
  input: BoqLineItemInput,
) {
  const { membership } = await requireProjectPermission("boq.edit", projectId);
  const data = boqLineItemSchema.parse(input);
  await updateBoqLineItem(membership.organizationId, lineItemId, data);
  revalidatePath(`/projects/${projectId}/boq/${boqId}`);
  return { success: true as const };
}

export async function deleteBoqLineItemAction(projectId: string, boqId: string, lineItemId: string) {
  const { membership } = await requireProjectPermission("boq.edit", projectId);
  await deleteBoqLineItem(membership.organizationId, lineItemId);
  revalidatePath(`/projects/${projectId}/boq/${boqId}`);
  return { success: true as const };
}
