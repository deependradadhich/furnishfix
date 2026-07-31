import { z } from "zod";

export const inviteProjectMemberSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  projectRoleId: z.string().min(1, "Select a role"),
});

export type InviteProjectMemberInput = z.infer<typeof inviteProjectMemberSchema>;
