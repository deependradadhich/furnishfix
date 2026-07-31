import { prisma } from "@/server/db/client";
import { storage } from "@/lib/storage";
import { getCurrentMembership } from "@/server/auth/session";

const attachmentInclude = {
  uploadedBy: { select: { id: true, name: true, image: true } },
  project: { select: { id: true, name: true } },
  room: { select: { id: true, name: true } },
  task: { select: { id: true, title: true } },
} as const;

export async function getAttachmentsByProject(organizationId: string, projectId: string) {
  return prisma.attachment.findMany({
    where: { organizationId, projectId },
    include: attachmentInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getAttachmentsByOrganization(organizationId: string) {
  return prisma.attachment.findMany({
    where: { organizationId },
    include: attachmentInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getAttachmentByKey(organizationId: string, key: string) {
  const url = `/api/files/${key}`;
  return prisma.attachment.findFirst({ where: { organizationId, url } });
}

/**
 * Authorizes serving a file to `userId` — internal org members (existing
 * behavior: any member of the attachment's org) or, for project-scoped
 * files, a portal user who's a ProjectMember of that project (no
 * OrganizationMember required).
 */
export async function canAccessAttachment(
  userId: string,
  attachment: { organizationId: string; projectId: string | null },
): Promise<boolean> {
  const membership = await getCurrentMembership(userId);
  if (membership && membership.organizationId === attachment.organizationId) return true;

  if (attachment.projectId) {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: attachment.projectId, userId } },
    });
    if (member) return true;
  }
  return false;
}

export async function getProjectPhotos(organizationId: string, projectId: string) {
  return prisma.attachment.findMany({
    where: { organizationId, projectId, kind: "photo" },
    include: attachmentInclude,
    orderBy: { createdAt: "desc" },
  });
}

export interface CreateAttachmentInput {
  organizationId: string;
  uploadedById: string;
  projectId?: string;
  roomId?: string;
  taskId?: string;
  moodboardId?: string;
  materialId?: string;
  furnitureId?: string;
  kind?: string;
  filename: string;
  buffer: Buffer;
  mimeType: string;
}

export async function createAttachment(input: CreateAttachmentInput) {
  const uploaded = await storage.upload({
    buffer: input.buffer,
    filename: input.filename,
    organizationId: input.organizationId,
    mimeType: input.mimeType,
  });

  return prisma.attachment.create({
    data: {
      organizationId: input.organizationId,
      uploadedById: input.uploadedById,
      projectId: input.projectId,
      roomId: input.roomId,
      taskId: input.taskId,
      moodboardId: input.moodboardId,
      materialId: input.materialId,
      furnitureId: input.furnitureId,
      kind: input.kind,
      filename: input.filename,
      url: uploaded.url,
      size: uploaded.size,
      mimeType: input.mimeType,
    },
    include: attachmentInclude,
  });
}

export async function getAttachmentProjectId(organizationId: string, attachmentId: string) {
  const attachment = await prisma.attachment.findFirst({
    where: { id: attachmentId, organizationId },
    select: { projectId: true },
  });
  return attachment?.projectId ?? null;
}

export async function getAttachmentAccessInfo(organizationId: string, attachmentId: string) {
  const attachment = await prisma.attachment.findFirst({
    where: { id: attachmentId, organizationId },
    select: { projectId: true, kind: true },
  });
  return attachment ? { projectId: attachment.projectId, kind: attachment.kind } : null;
}

export async function deleteAttachment(organizationId: string, attachmentId: string) {
  const attachment = await prisma.attachment.findFirstOrThrow({
    where: { id: attachmentId, organizationId },
  });
  const key = attachment.url.replace("/api/files/", "");
  await storage.delete(key);
  await prisma.attachment.delete({ where: { id: attachment.id } });
}
