import { z } from "zod";

export const createCommentSchema = z.object({
  taskId: z.string().min(1),
  body: z.string().trim().min(1, "Comment can't be empty").max(2000),
  parentId: z.string().min(1).optional(),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
