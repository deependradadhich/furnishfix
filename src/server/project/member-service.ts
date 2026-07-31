import { prisma } from "@/server/db/client";

export async function getProjectMembers(projectId: string) {
  return prisma.projectMember.findMany({
    where: { projectId },
    include: {
      user: { select: { id: true, name: true, email: true, image: true } },
      projectRole: true,
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function addProjectMember(input: {
  projectId: string;
  organizationId: string;
  userId: string;
  projectRoleId: string;
  invitedById: string;
}) {
  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId: input.projectId, userId: input.userId } },
  });
  if (existing) throw new Error("This person is already on the project team.");

  const role = await prisma.projectRole.findFirstOrThrow({
    where: { id: input.projectRoleId, organizationId: input.organizationId },
  });

  return prisma.projectMember.create({
    data: {
      projectId: input.projectId,
      userId: input.userId,
      projectRoleId: role.id,
      invitedById: input.invitedById,
    },
    include: { user: { select: { id: true, name: true, email: true, image: true } }, projectRole: true },
  });
}

export async function updateProjectMemberRole(
  projectId: string,
  memberId: string,
  organizationId: string,
  projectRoleId: string,
) {
  const role = await prisma.projectRole.findFirstOrThrow({
    where: { id: projectRoleId, organizationId },
  });
  return prisma.projectMember.update({
    where: { id: memberId, projectId },
    data: { projectRoleId: role.id },
  });
}

export async function removeProjectMember(projectId: string, memberId: string) {
  return prisma.projectMember.delete({ where: { id: memberId, projectId } });
}
