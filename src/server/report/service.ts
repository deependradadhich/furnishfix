import { prisma } from "@/server/db/client";
import type { QuotationStatus, PaymentDirection, PaymentStatus, ProjectStage, TaskStatus } from "@/generated/prisma/enums";

export async function getFinancialSummary(organizationId: string, projectId: string) {
  const quotations = await prisma.quotation.findMany({
    where: { organizationId, projectId },
    include: { lineItems: { select: { quantity: true, unitPrice: true } } },
  });

  const quotationTotalsByStatus = quotations.reduce(
    (acc, q) => {
      const total = q.lineItems.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0);
      acc[q.status] = (acc[q.status] ?? 0) + total;
      return acc;
    },
    {} as Record<QuotationStatus, number>,
  );

  const payments = await prisma.payment.findMany({
    where: { organizationId, projectId },
    select: { direction: true, status: true, amount: true },
  });

  const paymentTotals: Record<PaymentDirection, Record<PaymentStatus, number>> = {
    CLIENT: { PENDING: 0, PAID: 0, OVERDUE: 0 },
    VENDOR: { PENDING: 0, PAID: 0, OVERDUE: 0 },
  };
  for (const p of payments) {
    paymentTotals[p.direction][p.status] += Number(p.amount);
  }

  return {
    quotationTotalsByStatus,
    approvedQuotationTotal: quotationTotalsByStatus.APPROVED ?? 0,
    paymentTotals,
    clientReceived: paymentTotals.CLIENT.PAID,
    clientOutstanding: paymentTotals.CLIENT.PENDING + paymentTotals.CLIENT.OVERDUE,
    vendorPaid: paymentTotals.VENDOR.PAID,
    vendorOutstanding: paymentTotals.VENDOR.PENDING + paymentTotals.VENDOR.OVERDUE,
  };
}

export async function getProgressSummary(organizationId: string, projectId: string) {
  const [rooms, tasks] = await Promise.all([
    prisma.room.findMany({ where: { project: { id: projectId, organizationId } }, select: { stage: true } }),
    prisma.task.findMany({ where: { organizationId, projectId }, select: { status: true } }),
  ]);

  const roomsByStage = rooms.reduce(
    (acc, r) => {
      acc[r.stage] = (acc[r.stage] ?? 0) + 1;
      return acc;
    },
    {} as Record<ProjectStage, number>,
  );

  const tasksByStatus = tasks.reduce(
    (acc, t) => {
      acc[t.status] = (acc[t.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<TaskStatus, number>,
  );

  return { roomsByStage, tasksByStatus, roomCount: rooms.length, taskCount: tasks.length };
}
