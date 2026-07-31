import { z } from "zod";

export const furnitureSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  category: z.string().trim().max(60).optional(),
  unitCost: z
    .union([z.coerce.number().min(0, "Cost must be positive"), z.nan()])
    .optional()
    .transform((v) => (v === undefined || Number.isNaN(v) ? undefined : v)),
  unit: z.string().trim().max(30).optional(),
  vendorName: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type FurnitureInput = z.infer<typeof furnitureSchema>;
