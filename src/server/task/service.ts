import { prisma } from "@/server/db/client";
import { recomputeRoomProgress } from "@/server/room/service";
import type { TaskStatus, TaskPriority } from "@/generated/prisma/enums";

const taskInclude = {
  assignee: { select: { id: true, name: true, image: true } },
  createdBy: { select: { id: true, name: true, image: true } },
  room: { select: { id: true, name: true } },
  project: { select: { id: true, name: true } },
  _count: { select: { comments: true, attachments: true } },
} as const;

export async function getTasksByProject(
  organizationId: string,
  projectId: string,
  options?: { roomId?: string },
) {
  return prisma.task.findMany({
    where: {
      organizationId,
      projectId,
      roomId: options?.roomId,
    },
    include: taskInclude,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
}

export async function getTasksByOrganization(
  organizationId: string,
  filters?: { status?: TaskStatus; assigneeId?: string },
) {
  return prisma.task.findMany({
    where: {
      organizationId,
      status: filters?.status,
      assigneeId: filters?.assigneeId,
    },
    include: taskInclude,
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });
}

export async function getTaskById(organizationId: string, taskId: string) {
  return prisma.task.findFirst({
    where: { id: taskId, organizationId },
    include: {
      ...taskInclude,
      comments: {
        where: { parentId: null },
        include: {
          author: { select: { id: true, name: true, image: true } },
          replies: { include: { author: { select: { id: true, name: true, image: true } } } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export interface CreateTaskInput {
  projectId: string;
  roomId?: string | null;
  title: string;
  description?: string;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: Date | null;
}

export async function createTask(
  organizationId: string,
  createdById: string,
  input: CreateTaskInput,
) {
  const task = await prisma.task.create({
    data: {
      organizationId,
      projectId: input.projectId,
      roomId: input.roomId || null,
      title: input.title,
      description: input.description || null,
      priority: input.priority ?? "NONE",
      assigneeId: input.assigneeId || null,
      dueDate: input.dueDate || null,
      createdById,
    },
  });
  if (task.roomId) await recomputeRoomProgress(task.roomId);
  return task;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: Date | null;
}

export async function updateTask(organizationId: string, taskId: string, data: UpdateTaskInput) {
  const existing = await prisma.task.findFirstOrThrow({
    where: { id: taskId, organizationId },
    select: { id: true, roomId: true },
  });

  const task = await prisma.task.update({
    where: { id: existing.id },
    data: {
      ...data,
      completedAt: data.status === "COMPLETED" ? new Date() : data.status ? null : undefined,
    },
  });

  if (existing.roomId) await recomputeRoomProgress(existing.roomId);
  return task;
}

export async function deleteTask(organizationId: string, taskId: string) {
  const existing = await prisma.task.findFirstOrThrow({
    where: { id: taskId, organizationId },
    select: { id: true, roomId: true },
  });
  await prisma.task.delete({ where: { id: existing.id } });
  if (existing.roomId) await recomputeRoomProgress(existing.roomId);
}

export async function getTaskProjectId(taskId: string): Promise<string | null> {
  const task = await prisma.task.findUnique({ where: { id: taskId }, select: { projectId: true } });
  return task?.projectId ?? null;
}

/** Due-date-sorted view for the Timeline tab — distinct from getTasksByProject's status grouping. */
export async function getTasksWithDueDates(organizationId: string, projectId: string) {
  return prisma.task.findMany({
    where: { organizationId, projectId, dueDate: { not: null } },
    include: taskInclude,
    orderBy: { dueDate: "asc" },
  });
}
