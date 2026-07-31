import { NextResponse } from "next/server";
import { requireOrgMember, requireCompanyPermission } from "@/server/auth/session";
import { requireProjectPermissionAnyPath } from "@/server/auth/portal-session";
import { createAttachment } from "@/server/file/service";

const MAX_SIZE = 50 * 1024 * 1024; // 50MB

function readField(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" && value ? value : undefined;
}

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File size exceeds 50MB limit" }, { status: 400 });
  }

  const projectId = readField(form, "projectId");
  const roomId = readField(form, "roomId");
  const taskId = readField(form, "taskId");
  const moodboardId = readField(form, "moodboardId");
  const materialId = readField(form, "materialId");
  const furnitureId = readField(form, "furnitureId");
  const kind = readField(form, "kind");

  // Catalog photos: curated, company-level privilege, same as editing the catalog.
  // Project-scoped uploads (project/room/task/moodboard): need the right project
  // permission — checked via a path that also works for portal (Vendor) users
  // with no OrganizationMember, since this route is shared by both.
  // Anything else (general Files page): just org membership.
  const { session, organizationId } =
    materialId || furnitureId
      ? await requireCompanyPermission("material.edit").then((ctx) => ({
          session: ctx.session,
          organizationId: ctx.membership.organizationId,
        }))
      : projectId
        ? await requireProjectPermissionAnyPath(
            kind === "photo" ? "photo.upload" : moodboardId ? "design.edit" : "document.upload",
            projectId,
          )
        : await requireOrgMember().then((ctx) => ({
            session: ctx.session,
            organizationId: ctx.membership.organizationId,
          }));

  const buffer = Buffer.from(await file.arrayBuffer());

  const attachment = await createAttachment({
    organizationId,
    uploadedById: session.user.id,
    projectId,
    roomId,
    taskId,
    moodboardId,
    materialId,
    furnitureId,
    kind,
    filename: file.name,
    buffer,
    mimeType: file.type || "application/octet-stream",
  });

  return NextResponse.json(attachment, { status: 201 });
}
