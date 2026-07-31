import { z } from "zod";

export const createMeetingSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  description: z.string().trim().max(2000).optional(),
  scheduledAt: z.coerce.date(),
  location: z.string().trim().max(200).optional(),
});

export const updateMeetingSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  scheduledAt: z.coerce.date().optional(),
  location: z.string().trim().max(200).nullable().optional(),
});

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>;
