import { z } from "zod";

export const vendorSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  contactName: z.string().trim().max(120).optional(),
  email: z.union([z.string().trim().email("Enter a valid email"), z.literal("")]).optional(),
  phone: z.string().trim().max(30).optional(),
  category: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type VendorInput = z.infer<typeof vendorSchema>;
