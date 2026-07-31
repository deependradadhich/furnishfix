import { prisma } from "@/server/db/client";
import type { BoqStatus } from "@/generated/prisma/enums";

function computeTotal(lineItems: { quantity: { toString(): string }; unitCost: { toString(): string } }[]) {
  return lineItems.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitCost), 0);
}

function serializeLineItem<T extends { quantity: { toString(): string }; unitCost: { toString(): string } }>(
  item: T,
) {
  return { ...item, quantity: Number(item.quantity), unitCost: Number(item.unitCost) };
}

export async function getBoqsByProject(organizationId: string, projectId: string) {
  const boqs = await prisma.boq.findMany({
    where: { organizationId, projectId },
    include: { lineItems: true, createdBy: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: "desc" },
  });
  return boqs.map((b) => {
    const { lineItems, ...rest } = b;
    return { ...rest, total: computeTotal(lineItems), lineItemCount: lineItems.length };
  });
}

export async function getBoqById(organizationId: string, boqId: string) {
  const boq = await prisma.boq.findFirst({
    where: { id: boqId, organizationId },
    include: {
      lineItems: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { id: true, name: true, image: true } },
      project: { select: { id: true, name: true, clientName: true, location: true } },
    },
  });
  if (!boq) return null;
  return {
    ...boq,
    lineItems: boq.lineItems.map(serializeLineItem),
    total: computeTotal(boq.lineItems),
  };
}

export async function createBoq(organizationId: string, projectId: string, createdById: string, title: string) {
  return prisma.boq.create({
    data: { organizationId, projectId, createdById, title },
  });
}

export interface UpdateBoqInput {
  title?: string;
  status?: BoqStatus;
  notes?: string | null;
}

export async function updateBoq(organizationId: string, boqId: string, data: UpdateBoqInput) {
  await prisma.boq.findFirstOrThrow({ where: { id: boqId, organizationId } });
  return prisma.boq.update({ where: { id: boqId }, data });
}

export async function deleteBoq(organizationId: string, boqId: string) {
  await prisma.boq.findFirstOrThrow({ where: { id: boqId, organizationId } });
  return prisma.boq.delete({ where: { id: boqId } });
}

export interface BoqLineItemInput {
  description: string;
  category?: string;
  quantity: number;
  unit?: string;
  unitCost: number;
}

export async function addBoqLineItem(organizationId: string, boqId: string, data: BoqLineItemInput) {
  await prisma.boq.findFirstOrThrow({ where: { id: boqId, organizationId } });
  const count = await prisma.boqLineItem.count({ where: { boqId } });
  return prisma.boqLineItem.create({
    data: {
      boqId,
      description: data.description,
      category: data.category || null,
      quantity: data.quantity,
      unit: data.unit || null,
      unitCost: data.unitCost,
      sortOrder: count,
    },
  });
}

export async function updateBoqLineItem(
  organizationId: string,
  lineItemId: string,
  data: Partial<BoqLineItemInput>,
) {
  await prisma.boqLineItem.findFirstOrThrow({
    where: { id: lineItemId, boq: { organizationId } },
  });
  return prisma.boqLineItem.update({ where: { id: lineItemId }, data });
}

export async function deleteBoqLineItem(organizationId: string, lineItemId: string) {
  await prisma.boqLineItem.findFirstOrThrow({
    where: { id: lineItemId, boq: { organizationId } },
  });
  return prisma.boqLineItem.delete({ where: { id: lineItemId } });
}
