import { z } from "zod";

export const createTaskSchema = z.object({
  projectId: z.string().min(1),
  roomId: z.string().min(1).optional(),
  title: z.string().trim().min(1, "Task title is required").max(160),
  description: z.string().trim().max(2000).optional(),
  priority: z.enum(["NONE", "LOW", "MEDIUM", "HIGH"]).default("NONE"),
  assigneeId: z.string().min(1).optional(),
  dueDate: z.coerce.date().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
