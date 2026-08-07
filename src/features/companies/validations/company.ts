import { z } from "zod";

export const createCompanySchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(120),
  code: z.string().trim().max(30).optional(),
  plan: z.enum(["STARTER", "STUDIO", "AGENCY"]),
  trialDays: z.coerce.number().int().min(0).max(365).optional(),
  companyAdminEmail: z.string().trim().email("Enter a valid email"),
  demoRequestId: z.string().optional(),
});

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
