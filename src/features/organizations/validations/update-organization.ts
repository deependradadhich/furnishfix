import { z } from "zod";

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Workspace name is too short").max(80),
});

export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
