"use server";

import { revalidatePath } from "next/cache";
import { requireCompanyPermission } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { storage } from "@/lib/storage";

const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"]);

export async function updateOrganizationLogoAction(formData: FormData) {
  const { membership } = await requireCompanyPermission("settings.manage");

  const file = formData.get("logo");
  if (!(file instanceof File)) throw new Error("No logo file provided");
  if (file.size > MAX_LOGO_SIZE) throw new Error("Logo must be under 2MB");
  if (!ALLOWED_TYPES.has(file.type)) throw new Error("Logo must be a PNG, JPEG, GIF, WEBP, or SVG image");

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploaded = await storage.upload({
    buffer,
    filename: file.name,
    organizationId: membership.organizationId,
    mimeType: file.type,
  });

  await prisma.organization.update({
    where: { id: membership.organizationId },
    data: { logoUrl: `/api/logos/${uploaded.key}` },
  });

  revalidatePath("/settings");
  return { success: true as const };
}

export async function removeOrganizationLogoAction() {
  const { membership } = await requireCompanyPermission("settings.manage");
  await prisma.organization.update({
    where: { id: membership.organizationId },
    data: { logoUrl: null },
  });
  revalidatePath("/settings");
  return { success: true as const };
}
