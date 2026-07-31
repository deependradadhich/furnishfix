import { z } from "zod";

export const createPaymentSchema = z.object({
  direction: z.enum(["CLIENT", "VENDOR"]),
  amount: z.coerce.number().positive("Amount must be positive"),
  quotationId: z.string().optional(),
  purchaseOrderId: z.string().optional(),
  dueDate: z.coerce.date().optional(),
  method: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const updatePaymentSchema = z.object({
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).optional(),
  amount: z.coerce.number().positive().optional(),
  dueDate: z.coerce.date().nullable().optional(),
  method: z.string().trim().max(60).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;
