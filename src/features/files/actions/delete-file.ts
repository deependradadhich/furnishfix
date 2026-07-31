"use server";

import { revalidatePath } from "next/cache";
import { requireOrgMember, requireProjectPermission } from "@/server/auth/session";
import { deleteAttachment, getAttachmentAccessInfo } from "@/server/file/service";

export async function deleteFileAction(attachmentId: string) {
  const { membership } = await requireOrgMember();

  // Project-scoped files require document.delete on that project — except
  // site photos, which use photo.upload (the catalog only defines 2 photo.*
  // keys, matching the Materials/Furniture/Vendor "one key covers full CRUD"
  // precedent). Org-level files (not attached to a project) are deletable by
  // any org member.
  const info = await getAttachmentAccessInfo(membership.organizationId, attachmentId);
  if (info?.projectId) {
    await requireProjectPermission(info.kind === "photo" ? "photo.upload" : "document.delete", info.projectId);
  }

  await deleteAttachment(membership.organizationId, attachmentId);
  revalidatePath("/files");
  revalidatePath("/projects", "layout");
  return { success: true as const };
}
