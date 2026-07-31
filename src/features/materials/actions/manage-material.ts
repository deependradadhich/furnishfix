"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyPermission } from "@/server/auth/session";
import { createMaterial, updateMaterial, deleteMaterial } from "@/server/material/service";
import { materialSchema, type MaterialInput } from "@/features/materials/validations/material";

export async function createMaterialAction(input: MaterialInput) {
  const { membership } = await requireCompanyPermission("material.edit");
  const data = materialSchema.parse(input);
  const material = await createMaterial(membership.organizationId, data);
  revalidatePath("/materials");
  return { success: true as const, materialId: material.id };
}

export async function updateMaterialAction(materialId: string, input: MaterialInput) {
  const { membership } = await requireCompanyPermission("material.edit");
  const data = materialSchema.parse(input);
  await updateMaterial(membership.organizationId, materialId, data);
  revalidatePath("/materials");
  return { success: true as const };
}

export async function deleteMaterialAction(materialId: string) {
  const { membership } = await requireCompanyPermission("material.edit");
  await deleteMaterial(membership.organizationId, materialId);
  revalidatePath("/materials");
  return { success: true as const };
}
