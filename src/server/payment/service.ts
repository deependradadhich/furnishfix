import { prisma } from "@/server/db/client";
import type { PaymentDirection, PaymentStatus } from "@/generated/prisma/enums";

const paymentInclude = {
  quotation: { select: { id: true, title: true } },
  purchaseOrder: { select: { id: true, title: true, vendor: { select: { name: true } } } },
  createdBy: { select: { id: true, name: true, image: true } },
} as const;

function serialize<T extends { amount: { toString(): string } }>(payment: T) {
  return { ...payment, amount: Number(payment.amount) };
}

export async function getPaymentsByProject(organizationId: string, projectId: string) {
  const payments = await prisma.payment.findMany({
    where: { organizationId, projectId },
    include: paymentInclude,
    orderBy: { createdAt: "desc" },
  });
  return payments.map(serialize);
}

export interface CreatePaymentInput {
  direction: PaymentDirection;
  amount: number;
  quotationId?: string;
  purchaseOrderId?: string;
  dueDate?: Date;
  method?: string;
  notes?: string;
}

export async function createPayment(
  organizationId: string,
  projectId: string,
  createdById: string,
  data: CreatePaymentInput,
) {
  return prisma.payment.create({
    data: {
      organizationId,
      projectId,
      createdById,
      direction: data.direction,
      amount: data.amount,
      quotationId: data.quotationId || null,
      purchaseOrderId: data.purchaseOrderId || null,
      dueDate: data.dueDate || null,
      method: data.method || null,
      notes: data.notes || null,
    },
    include: paymentInclude,
  });
}

export interface UpdatePaymentInput {
  status?: PaymentStatus;
  amount?: number;
  dueDate?: Date | null;
  paidAt?: Date | null;
  method?: string | null;
  notes?: string | null;
}

export async function updatePayment(organizationId: string, paymentId: string, data: UpdatePaymentInput) {
  await prisma.payment.findFirstOrThrow({ where: { id: paymentId, organizationId } });
  return prisma.payment.update({ where: { id: paymentId }, data });
}

export async function markPaymentPaid(organizationId: string, paymentId: string) {
  await prisma.payment.findFirstOrThrow({ where: { id: paymentId, organizationId } });
  return prisma.payment.update({
    where: { id: paymentId },
    data: { status: "PAID", paidAt: new Date() },
  });
}

export async function deletePayment(organizationId: string, paymentId: string) {
  await prisma.payment.findFirstOrThrow({ where: { id: paymentId, organizationId } });
  return prisma.payment.delete({ where: { id: paymentId } });
}
