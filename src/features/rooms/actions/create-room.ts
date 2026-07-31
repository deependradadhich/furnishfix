"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { createRoom } from "@/server/room/service";
import { createRoomSchema, type CreateRoomInput } from "@/features/rooms/validations/create";

export async function createRoomAction(input: CreateRoomInput) {
  const data = createRoomSchema.parse(input);
  const { membership } = await requireProjectPermission("room.create", data.projectId);

  const room = await createRoom(membership.organizationId, data);

  revalidatePath(`/projects/${data.projectId}`);
  revalidatePath(`/projects/${data.projectId}/rooms`);
  return { success: true as const, roomId: room.id };
}
