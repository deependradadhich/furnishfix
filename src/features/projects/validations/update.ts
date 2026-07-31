import { z } from "zod";

export const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  clientName: z.string().trim().min(2).max(120).optional(),
  clientEmail: z.union([z.string().trim().email(), z.literal("")]).optional(),
  clientPhone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(160).optional(),
  budget: z
    .union([z.coerce.number().min(0), z.nan()])
    .optional()
    .transform((v) => (v === undefined || Number.isNaN(v) ? undefined : v)),
  stage: z.enum(["DESIGN", "PROCUREMENT", "EXECUTION", "FINISHING", "HANDOVER"]).optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
