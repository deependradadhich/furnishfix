import { z } from "zod";

export const createQuotationSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
});

export const updateQuotationSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  status: z.enum(["DRAFT", "SENT", "APPROVED", "REJECTED"]).optional(),
  validUntil: z.coerce.date().nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const lineItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(200),
  category: z.string().trim().max(60).optional(),
  quantity: z.coerce.number().positive("Quantity must be positive"),
  unitPrice: z.coerce.number().min(0, "Unit price must be positive"),
});

export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationInput = z.infer<typeof updateQuotationSchema>;
export type LineItemInput = z.infer<typeof lineItemSchema>;
