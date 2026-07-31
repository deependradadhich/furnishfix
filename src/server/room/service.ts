import { prisma } from "@/server/db/client";
import type { ProjectStage } from "@/generated/prisma/enums";

export async function getRoomsByProject(organizationId: string, projectId: string) {
  return prisma.room.findMany({
    where: { projectId, project: { organizationId } },
    include: {
      designer: { select: { id: true, name: true, image: true } },
      _count: { select: { tasks: true } },
      tasks: { select: { status: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getRoomById(organizationId: string, roomId: string) {
  return prisma.room.findFirst({
    where: { id: roomId, project: { organizationId } },
    include: {
      project: { select: { id: true, name: true, organizationId: true } },
      designer: { select: { id: true, name: true, image: true } },
      tasks: {
        orderBy: { createdAt: "desc" },
        include: {
          assignee: { select: { id: true, name: true, image: true } },
          room: { select: { id: true, name: true } },
          _count: { select: { comments: true, attachments: true } },
        },
      },
    },
  });
}

export interface CreateRoomInput {
  projectId: string;
  name: string;
  designerId?: string | null;
}

export async function createRoom(organizationId: string, input: CreateRoomInput) {
  const project = await prisma.project.findFirstOrThrow({
    where: { id: input.projectId, organizationId },
    select: { id: true },
  });
  return prisma.room.create({
    data: {
      projectId: project.id,
      name: input.name,
      designerId: input.designerId || null,
    },
  });
}

export interface UpdateRoomInput {
  name?: string;
  designerId?: string | null;
  stage?: ProjectStage;
  progress?: number;
}

export async function updateRoom(organizationId: string, roomId: string, data: UpdateRoomInput) {
  const room = await prisma.room.findFirstOrThrow({
    where: { id: roomId, project: { organizationId } },
    select: { id: true },
  });
  return prisma.room.update({ where: { id: room.id }, data });
}

export async function deleteRoom(organizationId: string, roomId: string) {
  const room = await prisma.room.findFirstOrThrow({
    where: { id: roomId, project: { organizationId } },
    select: { id: true },
  });
  return prisma.room.delete({ where: { id: room.id } });
}

/** Recomputes a room's progress from its tasks' completion state. Called after task mutations. */
export async function recomputeRoomProgress(roomId: string) {
  const tasks = await prisma.task.findMany({ where: { roomId }, select: { status: true } });
  if (tasks.length === 0) return;
  const completed = tasks.filter((t) => t.status === "COMPLETED").length;
  const progress = Math.round((completed / tasks.length) * 100);
  await prisma.room.update({ where: { id: roomId }, data: { progress } });
}
