import { z } from "zod";

export const deleteTaskSchema = z.object({
  taskId: z.string().min(1),
});

export type DeleteTaskInput = z.infer<typeof deleteTaskSchema>;
