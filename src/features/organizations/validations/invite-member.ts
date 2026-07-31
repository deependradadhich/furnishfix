import { z } from "zod";

export const inviteMemberSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  companyRoleId: z.string().min(1, "Select a role"),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
