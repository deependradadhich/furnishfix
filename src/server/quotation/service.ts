import { prisma } from "@/server/db/client";
import type { QuotationStatus } from "@/generated/prisma/enums";

function computeTotal(lineItems: { quantity: { toString(): string }; unitPrice: { toString(): string } }[]) {
  return lineItems.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0);
}

function serializeLineItem<T extends { quantity: { toString(): string }; unitPrice: { toString(): string } }>(
  item: T,
) {
  return { ...item, quantity: Number(item.quantity), unitPrice: Number(item.unitPrice) };
}

export async function getQuotationsByProject(organizationId: string, projectId: string) {
  const quotations = await prisma.quotation.findMany({
    where: { organizationId, projectId },
    include: { lineItems: true, createdBy: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: "desc" },
  });
  return quotations.map((q) => {
    const { lineItems, ...rest } = q;
    return { ...rest, total: computeTotal(lineItems), lineItemCount: lineItems.length };
  });
}

/** Identity lookup for pages that don't know the org/project until after fetching (print pages). */
export async function getQuotationOrgAndProject(quotationId: string) {
  return prisma.quotation.findUnique({
    where: { id: quotationId },
    select: { organizationId: true, projectId: true },
  });
}

export async function getQuotationById(organizationId: string, quotationId: string) {
  const quotation = await prisma.quotation.findFirst({
    where: { id: quotationId, organizationId },
    include: {
      lineItems: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { id: true, name: true, image: true } },
      project: { select: { id: true, name: true, clientName: true, clientEmail: true, location: true } },
    },
  });
  if (!quotation) return null;
  return {
    ...quotation,
    lineItems: quotation.lineItems.map(serializeLineItem),
    total: computeTotal(quotation.lineItems),
  };
}

export async function createQuotation(
  organizationId: string,
  projectId: string,
  createdById: string,
  title: string,
) {
  return prisma.quotation.create({
    data: { organizationId, projectId, createdById, title },
  });
}

export interface UpdateQuotationInput {
  title?: string;
  status?: QuotationStatus;
  validUntil?: Date | null;
  notes?: string | null;
}

export async function updateQuotation(organizationId: string, quotationId: string, data: UpdateQuotationInput) {
  await prisma.quotation.findFirstOrThrow({ where: { id: quotationId, organizationId } });
  return prisma.quotation.update({ where: { id: quotationId }, data });
}

export async function deleteQuotation(organizationId: string, quotationId: string) {
  await prisma.quotation.findFirstOrThrow({ where: { id: quotationId, organizationId } });
  return prisma.quotation.delete({ where: { id: quotationId } });
}

export interface LineItemInput {
  description: string;
  category?: string;
  quantity: number;
  unitPrice: number;
}

export async function addLineItem(organizationId: string, quotationId: string, data: LineItemInput) {
  await prisma.quotation.findFirstOrThrow({ where: { id: quotationId, organizationId } });
  const count = await prisma.quotationLineItem.count({ where: { quotationId } });
  return prisma.quotationLineItem.create({
    data: {
      quotationId,
      description: data.description,
      category: data.category || null,
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      sortOrder: count,
    },
  });
}

export async function updateLineItem(
  organizationId: string,
  lineItemId: string,
  data: Partial<LineItemInput>,
) {
  await prisma.quotationLineItem.findFirstOrThrow({
    where: { id: lineItemId, quotation: { organizationId } },
  });
  return prisma.quotationLineItem.update({ where: { id: lineItemId }, data });
}

export async function deleteLineItem(organizationId: string, lineItemId: string) {
  await prisma.quotationLineItem.findFirstOrThrow({
    where: { id: lineItemId, quotation: { organizationId } },
  });
  return prisma.quotationLineItem.delete({ where: { id: lineItemId } });
}
