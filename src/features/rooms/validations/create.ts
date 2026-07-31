import { z } from "zod";

export const createRoomSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().trim().min(1, "Room name is required").max(80),
  designerId: z.string().min(1).optional(),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
