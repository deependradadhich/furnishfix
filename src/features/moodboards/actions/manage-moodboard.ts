"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermission } from "@/server/auth/session";
import {
  createMoodboard,
  updateMoodboard,
  deleteMoodboard,
  addMaterialToMoodboard,
  removeMaterialFromMoodboard,
  addFurnitureToMoodboard,
  removeFurnitureFromMoodboard,
} from "@/server/moodboard/service";
import {
  createMoodboardSchema,
  updateMoodboardSchema,
  catalogLinkSchema,
  type CreateMoodboardInput,
  type UpdateMoodboardInput,
  type CatalogLinkInput,
} from "@/features/moodboards/validations/moodboard";

function revalidateRoom(projectId: string, roomId: string) {
  revalidatePath(`/projects/${projectId}/rooms/${roomId}`);
}

export async function createMoodboardAction(projectId: string, input: CreateMoodboardInput) {
  const { session, membership } = await requireProjectPermission("design.edit", projectId);
  const data = createMoodboardSchema.parse(input);
  const moodboard = await createMoodboard(membership.organizationId, data.roomId, session.user.id, data.name);
  revalidateRoom(projectId, data.roomId);
  return { success: true as const, moodboardId: moodboard.id };
}

export async function updateMoodboardAction(
  projectId: string,
  roomId: string,
  moodboardId: string,
  input: UpdateMoodboardInput,
) {
  const { membership } = await requireProjectPermission("design.edit", projectId);
  const data = updateMoodboardSchema.parse(input);
  await updateMoodboard(membership.organizationId, moodboardId, data);
  revalidateRoom(projectId, roomId);
  return { success: true as const };
}

export async function deleteMoodboardAction(projectId: string, roomId: string, moodboardId: string) {
  const { membership } = await requireProjectPermission("design.edit", projectId);
  await deleteMoodboard(membership.organizationId, moodboardId);
  revalidateRoom(projectId, roomId);
  return { success: true as const };
}

export async function addMaterialToMoodboardAction(
  projectId: string,
  roomId: string,
  moodboardId: string,
  input: CatalogLinkInput,
) {
  const { membership } = await requireProjectPermission("design.edit", projectId);
  const data = catalogLinkSchema.parse(input);
  await addMaterialToMoodboard(membership.organizationId, moodboardId, data.itemId, data.note);
  revalidateRoom(projectId, roomId);
  return { success: true as const };
}

export async function removeMaterialFromMoodboardAction(
  projectId: string,
  roomId: string,
  moodboardId: string,
  materialId: string,
) {
  const { membership } = await requireProjectPermission("design.edit", projectId);
  await removeMaterialFromMoodboard(membership.organizationId, moodboardId, materialId);
  revalidateRoom(projectId, roomId);
  return { success: true as const };
}

export async function addFurnitureToMoodboardAction(
  projectId: string,
  roomId: string,
  moodboardId: string,
  input: CatalogLinkInput,
) {
  const { membership } = await requireProjectPermission("design.edit", projectId);
  const data = catalogLinkSchema.parse(input);
  await addFurnitureToMoodboard(membership.organizationId, moodboardId, data.itemId, data.note);
  revalidateRoom(projectId, roomId);
  return { success: true as const };
}

export async function removeFurnitureFromMoodboardAction(
  projectId: string,
  roomId: string,
  moodboardId: string,
  furnitureId: string,
) {
  const { membership } = await requireProjectPermission("design.edit", projectId);
  await removeFurnitureFromMoodboard(membership.organizationId, moodboardId, furnitureId);
  revalidateRoom(projectId, roomId);
  return { success: true as const };
}
