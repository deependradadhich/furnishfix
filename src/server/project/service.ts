import { prisma } from "@/server/db/client";
import type { ProjectStage } from "@/generated/prisma/enums";

export interface CreateProjectInput {
  organizationId: string;
  createdById: string;
  name: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  location?: string;
  budget?: number;
}

export async function createProject(input: CreateProjectInput) {
  return prisma.project.create({
    data: {
      organizationId: input.organizationId,
      createdById: input.createdById,
      name: input.name,
      clientName: input.clientName,
      clientEmail: input.clientEmail || null,
      clientPhone: input.clientPhone || null,
      location: input.location || null,
      budget: input.budget ?? null,
    },
  });
}

export interface UpdateProjectInput {
  name?: string;
  clientName?: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  location?: string | null;
  budget?: number | null;
  stage?: ProjectStage;
}

export async function updateProject(
  organizationId: string,
  projectId: string,
  data: UpdateProjectInput,
) {
  return prisma.project.update({
    where: { id: projectId, organizationId },
    data,
  });
}

export async function archiveProject(organizationId: string, projectId: string) {
  return prisma.project.update({
    where: { id: projectId, organizationId },
    data: { archivedAt: new Date() },
  });
}

export async function unarchiveProject(organizationId: string, projectId: string) {
  return prisma.project.update({
    where: { id: projectId, organizationId },
    data: { archivedAt: null },
  });
}

export async function deleteProject(organizationId: string, projectId: string) {
  return prisma.project.delete({ where: { id: projectId, organizationId } });
}

export async function duplicateProject(organizationId: string, projectId: string) {
  const original = await prisma.project.findUniqueOrThrow({
    where: { id: projectId, organizationId },
    include: { rooms: true },
  });

  return prisma.project.create({
    data: {
      organizationId,
      createdById: original.createdById,
      name: `${original.name} (Copy)`,
      clientName: original.clientName,
      clientEmail: original.clientEmail,
      clientPhone: original.clientPhone,
      location: original.location,
      budget: original.budget,
      rooms: {
        create: original.rooms.map((room) => ({
          name: room.name,
          designerId: room.designerId,
        })),
      },
    },
  });
}

export async function getProjects(
  organizationId: string,
  options?: { includeArchived?: boolean; visibleProjectIds?: string[] | "ALL" },
) {
  const scope = options?.visibleProjectIds;
  if (scope && scope !== "ALL" && scope.length === 0) return [];

  const projects = await prisma.project.findMany({
    where: {
      organizationId,
      archivedAt: options?.includeArchived ? undefined : null,
      id: scope && scope !== "ALL" ? { in: scope } : undefined,
    },
    include: {
      rooms: { select: { progress: true } },
      _count: { select: { rooms: true, tasks: true } },
      tasks: {
        where: { assigneeId: { not: null } },
        select: { assignee: { select: { id: true, name: true, image: true } } },
        distinct: ["assigneeId"],
        take: 4,
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return projects.map((project) => {
    const progress =
      project.rooms.length === 0
        ? 0
        : Math.round(
            project.rooms.reduce((sum, room) => sum + room.progress, 0) / project.rooms.length,
          );

    return {
      id: project.id,
      name: project.name,
      clientName: project.clientName,
      location: project.location,
      stage: project.stage,
      budget: project.budget ? Number(project.budget) : null,
      updatedAt: project.updatedAt,
      roomsCount: project._count.rooms,
      tasksCount: project._count.tasks,
      progress,
      team: project.tasks.map((t) => t.assignee!).filter(Boolean),
    };
  });
}

export async function getProjectById(organizationId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId, organizationId },
    include: {
      rooms: { orderBy: { createdAt: "asc" } },
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { rooms: true, tasks: true, attachments: true } },
    },
  });
  if (!project) return null;

  const progress =
    project.rooms.length === 0
      ? 0
      : Math.round(project.rooms.reduce((sum, r) => sum + r.progress, 0) / project.rooms.length);

  return {
    ...project,
    budget: project.budget ? Number(project.budget) : null,
    progress,
  };
}
