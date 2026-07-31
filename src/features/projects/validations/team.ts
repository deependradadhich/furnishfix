import { z } from "zod";

export const addProjectMemberSchema = z.object({
  userId: z.string().min(1, "Select a person"),
  projectRoleId: z.string().min(1, "Select a role"),
});

export type AddProjectMemberInput = z.infer<typeof addProjectMemberSchema>;
