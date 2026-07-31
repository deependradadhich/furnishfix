import { z } from "zod";

export const createApprovalSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  description: z.string().trim().max(2000).optional(),
  quotationId: z.string().optional(),
});

export const decideApprovalSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
});

export type CreateApprovalInput = z.infer<typeof createApprovalSchema>;
export type DecideApprovalInput = z.infer<typeof decideApprovalSchema>;
