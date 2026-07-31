import { z } from "zod";

export const createPurchaseOrderSchema = z.object({
  vendorId: z.string().min(1, "Select a vendor"),
  title: z.string().trim().min(1, "Title is required").max(160),
});

export const updatePurchaseOrderSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  status: z.enum(["DRAFT", "SENT", "CONFIRMED", "DELIVERED", "CANCELLED"]).optional(),
  vendorId: z.string().min(1).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const poLineItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(200),
  quantity: z.coerce.number().positive("Quantity must be positive"),
  unitPrice: z.coerce.number().min(0, "Unit price must be positive"),
});

export type CreatePurchaseOrderInput = z.infer<typeof createPurchaseOrderSchema>;
export type UpdatePurchaseOrderInput = z.infer<typeof updatePurchaseOrderSchema>;
export type POLineItemInput = z.infer<typeof poLineItemSchema>;
