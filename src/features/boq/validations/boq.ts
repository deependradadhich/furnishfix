import { z } from "zod";

export const createBoqSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
});

export const updateBoqSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  status: z.enum(["DRAFT", "FINALIZED"]).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const boqLineItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(200),
  category: z.string().trim().max(60).optional(),
  quantity: z.coerce.number().positive("Quantity must be positive"),
  unit: z.string().trim().max(30).optional(),
  unitCost: z.coerce.number().min(0, "Unit cost must be positive"),
});

export type CreateBoqInput = z.infer<typeof createBoqSchema>;
export type UpdateBoqInput = z.infer<typeof updateBoqSchema>;
export type BoqLineItemInput = z.infer<typeof boqLineItemSchema>;
