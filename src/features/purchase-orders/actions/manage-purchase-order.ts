"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import {
  createPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  addPurchaseOrderLineItem,
  updatePurchaseOrderLineItem,
  deletePurchaseOrderLineItem,
} from "@/server/purchase-order/service";
import {
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
  poLineItemSchema,
  type CreatePurchaseOrderInput,
  type UpdatePurchaseOrderInput,
  type POLineItemInput,
} from "@/features/purchase-orders/validations/purchase-order";

export async function createPurchaseOrderAction(projectId: string, input: CreatePurchaseOrderInput) {
  const { session, membership } = await requireProjectPermission("vendor.manage", projectId);
  const data = createPurchaseOrderSchema.parse(input);
  const order = await createPurchaseOrder(membership.organizationId, projectId, session.user.id, data.vendorId, data.title);
  revalidatePath(`/projects/${projectId}/purchase-orders`);
  redirect(`/projects/${projectId}/purchase-orders/${order.id}`);
}

export async function updatePurchaseOrderAction(
  projectId: string,
  purchaseOrderId: string,
  input: UpdatePurchaseOrderInput,
) {
  const { membership } = await requireProjectPermission("vendor.manage", projectId);
  const data = updatePurchaseOrderSchema.parse(input);
  await updatePurchaseOrder(membership.organizationId, purchaseOrderId, data);
  revalidatePath(`/projects/${projectId}/purchase-orders`);
  revalidatePath(`/projects/${projectId}/purchase-orders/${purchaseOrderId}`);
  return { success: true as const };
}

export async function deletePurchaseOrderAction(projectId: string, purchaseOrderId: string) {
  const { membership } = await requireProjectPermission("vendor.manage", projectId);
  await deletePurchaseOrder(membership.organizationId, purchaseOrderId);
  revalidatePath(`/projects/${projectId}/purchase-orders`);
  redirect(`/projects/${projectId}/purchase-orders`);
}

export async function addPOLineItemAction(projectId: string, purchaseOrderId: string, input: POLineItemInput) {
  const { membership } = await requireProjectPermission("vendor.manage", projectId);
  const data = poLineItemSchema.parse(input);
  await addPurchaseOrderLineItem(membership.organizationId, purchaseOrderId, data);
  revalidatePath(`/projects/${projectId}/purchase-orders/${purchaseOrderId}`);
  return { success: true as const };
}

export async function updatePOLineItemAction(
  projectId: string,
  purchaseOrderId: string,
  lineItemId: string,
  input: POLineItemInput,
) {
  const { membership } = await requireProjectPermission("vendor.manage", projectId);
  const data = poLineItemSchema.parse(input);
  await updatePurchaseOrderLineItem(membership.organizationId, lineItemId, data);
  revalidatePath(`/projects/${projectId}/purchase-orders/${purchaseOrderId}`);
  return { success: true as const };
}

export async function deletePOLineItemAction(projectId: string, purchaseOrderId: string, lineItemId: string) {
  const { membership } = await requireProjectPermission("vendor.manage", projectId);
  await deletePurchaseOrderLineItem(membership.organizationId, lineItemId);
  revalidatePath(`/projects/${projectId}/purchase-orders/${purchaseOrderId}`);
  return { success: true as const };
}
