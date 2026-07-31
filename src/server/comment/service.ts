import { prisma } from "@/server/db/client";

const authorSelect = { author: { select: { id: true, name: true, image: true } } } as const;

export async function addTaskComment(input: {
  taskId: string;
  authorId: string;
  body: string;
  parentId?: string;
}) {
  return prisma.comment.create({
    data: {
      taskId: input.taskId,
      authorId: input.authorId,
      body: input.body,
      parentId: input.parentId,
    },
    include: authorSelect,
  });
}

export async function getProjectMessages(organizationId: string, projectId: string) {
  return prisma.comment.findMany({
    where: { projectId, project: { organizationId } },
    include: authorSelect,
    orderBy: { createdAt: "asc" },
  });
}

export async function sendProjectMessage(input: { projectId: string; authorId: string; body: string }) {
  return prisma.comment.create({
    data: {
      projectId: input.projectId,
      authorId: input.authorId,
      body: input.body,
    },
    include: authorSelect,
  });
}
