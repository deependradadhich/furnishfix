"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyPermission } from "@/server/auth/session";
import { createVendor, updateVendor, deleteVendor } from "@/server/vendor/service";
import { vendorSchema, type VendorInput } from "@/features/vendors/validations/vendor";

export async function createVendorAction(input: VendorInput) {
  const { membership } = await requireCompanyPermission("vendor.manage");
  const data = vendorSchema.parse(input);
  const vendor = await createVendor(membership.organizationId, data);
  revalidatePath("/vendors");
  return { success: true as const, vendorId: vendor.id };
}

export async function updateVendorAction(vendorId: string, input: VendorInput) {
  const { membership } = await requireCompanyPermission("vendor.manage");
  const data = vendorSchema.parse(input);
  await updateVendor(membership.organizationId, vendorId, data);
  revalidatePath("/vendors");
  return { success: true as const };
}

export async function deleteVendorAction(vendorId: string) {
  const { membership } = await requireCompanyPermission("vendor.manage");
  await deleteVendor(membership.organizationId, vendorId);
  revalidatePath("/vendors");
  return { success: true as const };
}
