import { z } from "zod";

export const publicDemoRequestSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(120),
  contactName: z.string().trim().min(1, "Contact name is required").max(120),
  email: z.string().trim().email("Enter a valid email").max(200),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(80).optional(),
  state: z.string().trim().max(80).optional(),
  companySize: z.coerce.number().int().min(0).max(100000).optional(),
  activeProjectsApprox: z.coerce.number().int().min(0).max(100000).optional(),
  preferredDate: z.coerce.date().optional(),
  preferredTime: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export type PublicDemoRequestInput = z.infer<typeof publicDemoRequestSchema>;
