import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Project name is required").max(120),
  clientName: z.string().trim().min(2, "Client name is required").max(120),
  clientEmail: z.union([z.string().trim().email("Enter a valid email"), z.literal("")]).optional(),
  clientPhone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(160).optional(),
  budget: z
    .union([z.coerce.number().min(0, "Budget must be positive"), z.nan()])
    .optional()
    .transform((v) => (v === undefined || Number.isNaN(v) ? undefined : v)),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
