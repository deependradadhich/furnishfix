import { z } from "zod";

export const createMoodboardSchema = z.object({
  roomId: z.string().min(1),
  name: z.string().trim().min(1, "Name is required").max(120),
});

export const updateMoodboardSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4F46E5")).max(12).optional(),
});

export const catalogLinkSchema = z.object({
  itemId: z.string().min(1),
  note: z.string().trim().max(300).optional(),
});

export type CreateMoodboardInput = z.infer<typeof createMoodboardSchema>;
export type UpdateMoodboardInput = z.infer<typeof updateMoodboardSchema>;
export type CatalogLinkInput = z.infer<typeof catalogLinkSchema>;
