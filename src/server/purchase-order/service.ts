import { prisma } from "@/server/db/client";
import type { PurchaseOrderStatus } from "@/generated/prisma/enums";

function computeTotal(lineItems: { quantity: { toString(): string }; unitPrice: { toString(): string } }[]) {
  return lineItems.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0);
}

function serializeLineItem<T extends { quantity: { toString(): string }; unitPrice: { toString(): string } }>(
  item: T,
) {
  return { ...item, quantity: Number(item.quantity), unitPrice: Number(item.unitPrice) };
}

export async function getPurchaseOrdersByProject(organizationId: string, projectId: string) {
  const orders = await prisma.purchaseOrder.findMany({
    where: { organizationId, projectId },
    include: {
      lineItems: true,
      vendor: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return orders.map((o) => {
    const { lineItems, ...rest } = o;
    return { ...rest, total: computeTotal(lineItems), lineItemCount: lineItems.length };
  });
}

export async function getPurchaseOrderById(organizationId: string, purchaseOrderId: string) {
  const order = await prisma.purchaseOrder.findFirst({
    where: { id: purchaseOrderId, organizationId },
    include: {
      lineItems: { orderBy: { sortOrder: "asc" } },
      vendor: true,
      createdBy: { select: { id: true, name: true, image: true } },
      project: { select: { id: true, name: true } },
    },
  });
  if (!order) return null;
  return {
    ...order,
    lineItems: order.lineItems.map(serializeLineItem),
    total: computeTotal(order.lineItems),
  };
}

export async function createPurchaseOrder(
  organizationId: string,
  projectId: string,
  createdById: string,
  vendorId: string,
  title: string,
) {
  await prisma.vendor.findFirstOrThrow({ where: { id: vendorId, organizationId } });
  return prisma.purchaseOrder.create({
    data: { organizationId, projectId, createdById, vendorId, title },
  });
}

export interface UpdatePurchaseOrderInput {
  title?: string;
  status?: PurchaseOrderStatus;
  vendorId?: string;
  notes?: string | null;
}

export async function updatePurchaseOrder(
  organizationId: string,
  purchaseOrderId: string,
  data: UpdatePurchaseOrderInput,
) {
  await prisma.purchaseOrder.findFirstOrThrow({ where: { id: purchaseOrderId, organizationId } });
  return prisma.purchaseOrder.update({ where: { id: purchaseOrderId }, data });
}

export async function deletePurchaseOrder(organizationId: string, purchaseOrderId: string) {
  await prisma.purchaseOrder.findFirstOrThrow({ where: { id: purchaseOrderId, organizationId } });
  return prisma.purchaseOrder.delete({ where: { id: purchaseOrderId } });
}

export interface PurchaseOrderLineItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export async function addPurchaseOrderLineItem(
  organizationId: string,
  purchaseOrderId: string,
  data: PurchaseOrderLineItemInput,
) {
  await prisma.purchaseOrder.findFirstOrThrow({ where: { id: purchaseOrderId, organizationId } });
  const count = await prisma.purchaseOrderLineItem.count({ where: { purchaseOrderId } });
  return prisma.purchaseOrderLineItem.create({
    data: { purchaseOrderId, ...data, sortOrder: count },
  });
}

export async function updatePurchaseOrderLineItem(
  organizationId: string,
  lineItemId: string,
  data: Partial<PurchaseOrderLineItemInput>,
) {
  await prisma.purchaseOrderLineItem.findFirstOrThrow({
    where: { id: lineItemId, purchaseOrder: { organizationId } },
  });
  return prisma.purchaseOrderLineItem.update({ where: { id: lineItemId }, data });
}

export async function deletePurchaseOrderLineItem(organizationId: string, lineItemId: string) {
  await prisma.purchaseOrderLineItem.findFirstOrThrow({
    where: { id: lineItemId, purchaseOrder: { organizationId } },
  });
  return prisma.purchaseOrderLineItem.delete({ where: { id: lineItemId } });
}
