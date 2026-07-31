import { z } from "zod";

export const updateRoomSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  designerId: z.string().min(1).nullable().optional(),
  stage: z.enum(["DESIGN", "PROCUREMENT", "EXECUTION", "FINISHING", "HANDOVER"]).optional(),
  progress: z.coerce.number().min(0).max(100).optional(),
});

export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
