"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyPermission } from "@/server/auth/session";
import { createFurniture, updateFurniture, deleteFurniture } from "@/server/furniture/service";
import { furnitureSchema, type FurnitureInput } from "@/features/furniture/validations/furniture";

export async function createFurnitureAction(input: FurnitureInput) {
  const { membership } = await requireCompanyPermission("material.edit");
  const data = furnitureSchema.parse(input);
  const furniture = await createFurniture(membership.organizationId, data);
  revalidatePath("/furniture");
  return { success: true as const, furnitureId: furniture.id };
}

export async function updateFurnitureAction(furnitureId: string, input: FurnitureInput) {
  const { membership } = await requireCompanyPermission("material.edit");
  const data = furnitureSchema.parse(input);
  await updateFurniture(membership.organizationId, furnitureId, data);
  revalidatePath("/furniture");
  return { success: true as const };
}

export async function deleteFurnitureAction(furnitureId: string) {
  const { membership } = await requireCompanyPermission("material.edit");
  await deleteFurniture(membership.organizationId, furnitureId);
  revalidatePath("/furniture");
  return { success: true as const };
}
