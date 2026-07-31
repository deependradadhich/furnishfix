import { prisma } from "@/server/db/client";

/**
 * Not org-scoped, deliberately — a Vendor/Customer could plausibly be a
 * ProjectMember on projects belonging to different organizations (no
 * uniqueness constraint prevents that), so this is keyed purely off userId.
 */
export async function getPortalProjectsForUser(userId: string) {
  const memberships = await prisma.projectMember.findMany({
    where: { userId },
    include: {
      project: { select: { id: true, name: true, clientName: true, stage: true } },
      projectRole: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return memberships.map((m) => ({
    projectId: m.project.id,
    projectName: m.project.name,
    clientName: m.project.clientName,
    stage: m.project.stage,
    roleName: m.projectRole.name,
  }));
}
