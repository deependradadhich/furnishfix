"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import { updateRoom, deleteRoom } from "@/server/room/service";
import { updateRoomSchema, type UpdateRoomInput } from "@/features/rooms/validations/update";

export async function updateRoomAction(
  roomId: string,
  projectId: string,
  input: UpdateRoomInput,
) {
  const { membership } = await requireProjectPermission("room.update", projectId);
  const data = updateRoomSchema.parse(input);

  await updateRoom(membership.organizationId, roomId, data);

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/rooms`);
  revalidatePath(`/projects/${projectId}/rooms/${roomId}`);
  return { success: true as const };
}

export async function deleteRoomAction(roomId: string, projectId: string) {
  const { membership } = await requireProjectPermission("room.delete", projectId);
  await deleteRoom(membership.organizationId, roomId);

  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/rooms`);
  return { success: true as const };
}
