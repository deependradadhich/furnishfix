import { prisma } from "@/server/db/client";

const approvalInclude = {
  requestedBy: { select: { id: true, name: true, image: true } },
  decidedBy: { select: { id: true, name: true, image: true } },
} as const;

export async function getApprovalsByProject(organizationId: string, projectId: string) {
  return prisma.approval.findMany({
    where: { organizationId, projectId },
    include: approvalInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getApprovalsByQuotation(organizationId: string, quotationId: string) {
  return prisma.approval.findMany({
    where: { organizationId, quotationId },
    include: approvalInclude,
    orderBy: { createdAt: "desc" },
  });
}

export interface CreateApprovalInput {
  title: string;
  description?: string;
  quotationId?: string;
}

export async function createApproval(
  organizationId: string,
  projectId: string,
  requestedById: string,
  data: CreateApprovalInput,
) {
  return prisma.approval.create({
    data: {
      organizationId,
      projectId,
      requestedById,
      title: data.title,
      description: data.description || null,
      quotationId: data.quotationId || null,
    },
    include: approvalInclude,
  });
}

export async function decideApproval(
  organizationId: string,
  approvalId: string,
  decidedById: string,
  status: "APPROVED" | "REJECTED",
) {
  await prisma.approval.findFirstOrThrow({ where: { id: approvalId, organizationId } });
  return prisma.approval.update({
    where: { id: approvalId },
    data: { status, decidedById, decidedAt: new Date() },
  });
}

export async function deleteApproval(organizationId: string, approvalId: string) {
  await prisma.approval.findFirstOrThrow({ where: { id: approvalId, organizationId } });
  return prisma.approval.delete({ where: { id: approvalId } });
}
