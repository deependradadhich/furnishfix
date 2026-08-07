import { randomBytes } from "crypto";
import { prisma } from "@/server/db/client";

/**
 * Organizations are now created exclusively by the platform layer
 * (see server/platform/service.ts#platformCreateOrganization) — there is no
 * self-serve org creation anymore. This is exported for that module to reuse
 * rather than duplicating a slug-uniqueness helper.
 */
export function slugify(input: string) {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base || "organization";
}

export async function getOrganizationMembersLite(organizationId: string) {
  const members = await prisma.organizationMember.findMany({
    where: { organizationId },
    include: { user: { select: { id: true, name: true, email: true, image: true } } },
    orderBy: { createdAt: "asc" },
  });
  return members.map((m) => ({
    id: m.user.id,
    name: m.user.name,
    email: m.user.email,
    image: m.user.image,
  }));
}

export async function getOrganizationWithMembers(organizationId: string) {
  const organization = await prisma.organization.findUniqueOrThrow({
    where: { id: organizationId },
    include: {
      members: {
        include: { user: true, companyRole: true },
        orderBy: { createdAt: "asc" },
      },
      // Company-level pending invites only — project invites (companyRoleId
      // null) belong on the project's Team page, not workspace Settings.
      invitations: {
        where: { status: "PENDING", companyRoleId: { not: null } },
        include: { invitedBy: true, companyRole: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  return {
    ...organization,
    // companyRole is guaranteed non-null by the companyRoleId filter above.
    invitations: organization.invitations.map((inv) => ({ ...inv, companyRole: inv.companyRole! })),
  };
}

export async function updateOrganizationName(organizationId: string, name: string) {
  return prisma.organization.update({ where: { id: organizationId }, data: { name } });
}

export async function inviteMember(input: {
  organizationId: string;
  email: string;
  companyRoleId: string;
  invitedById: string;
  /** Set only by platformCreateOrganization() — drives the branded onboarding screen. */
  isCompanyAdminInvite?: boolean;
}) {
  const existingMember = await prisma.organizationMember.findFirst({
    where: { organizationId: input.organizationId, user: { email: input.email } },
  });
  if (existingMember) throw new Error("This person is already a member of the organization.");

  const role = await prisma.companyRole.findFirstOrThrow({
    where: { id: input.companyRoleId, organizationId: input.organizationId },
  });

  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return prisma.invitation.create({
    data: {
      organizationId: input.organizationId,
      email: input.email,
      companyRoleId: role.id,
      invitedById: input.invitedById,
      token,
      expiresAt,
      isCompanyAdminInvite: input.isCompanyAdminInvite ?? false,
    },
  });
}

/**
 * Invites an external Customer/Vendor contact to a single project — they get
 * a ProjectMember on accept, never a CompanyRole. Duplicate check is scoped
 * to "already a member of this project", not inviteMember's "already an
 * OrganizationMember of this org" check, which would be the wrong scope here
 * (and would incorrectly block a legitimate project invite to someone who
 * happens to already work at the company for unrelated reasons).
 */
export async function inviteProjectMember(input: {
  organizationId: string;
  projectId: string;
  email: string;
  projectRoleId: string;
  invitedById: string;
}) {
  const existingMember = await prisma.projectMember.findFirst({
    where: { projectId: input.projectId, user: { email: input.email } },
  });
  if (existingMember) throw new Error("This person is already on the project team.");

  const role = await prisma.projectRole.findFirstOrThrow({
    where: { id: input.projectRoleId, organizationId: input.organizationId },
  });

  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return prisma.invitation.create({
    data: {
      organizationId: input.organizationId,
      email: input.email,
      projectId: input.projectId,
      projectRoleId: role.id,
      invitedById: input.invitedById,
      token,
      expiresAt,
    },
  });
}

export async function revokeInvitation(organizationId: string, invitationId: string) {
  return prisma.invitation.update({
    where: { id: invitationId, organizationId },
    data: { status: "REVOKED" },
  });
}

export async function acceptInvitation(token: string, userId: string) {
  const invitation = await prisma.invitation.findUnique({ where: { token } });
  if (!invitation || invitation.status !== "PENDING") {
    throw new Error("This invitation is no longer valid.");
  }
  if (invitation.expiresAt < new Date()) {
    throw new Error("This invitation has expired.");
  }

  if (invitation.projectId && invitation.projectRoleId) {
    await prisma.$transaction([
      prisma.projectMember.upsert({
        where: {
          projectId_userId: { projectId: invitation.projectId, userId },
        },
        create: {
          projectId: invitation.projectId,
          userId,
          projectRoleId: invitation.projectRoleId,
          invitedById: invitation.invitedById,
        },
        update: {},
      }),
      prisma.invitation.update({ where: { id: invitation.id }, data: { status: "ACCEPTED" } }),
    ]);
    return { organizationId: invitation.organizationId, projectId: invitation.projectId };
  }

  await prisma.$transaction([
    prisma.organizationMember.upsert({
      where: {
        organizationId_userId: { organizationId: invitation.organizationId, userId },
      },
      create: {
        organizationId: invitation.organizationId,
        userId,
        companyRoleId: invitation.companyRoleId!,
      },
      update: {},
    }),
    prisma.invitation.update({ where: { id: invitation.id }, data: { status: "ACCEPTED" } }),
  ]);

  return { organizationId: invitation.organizationId, projectId: null };
}

/** Throws if `memberId` is the last member in the org holding a bypass-all (Owner-equivalent) role. */
async function assertNotLastBypassMember(organizationId: string, memberId: string) {
  const member = await prisma.organizationMember.findFirstOrThrow({
    where: { id: memberId, organizationId },
    include: { companyRole: true },
  });
  if (!member.companyRole.bypassAllChecks) return;

  const otherBypassMembers = await prisma.organizationMember.count({
    where: {
      organizationId,
      id: { not: memberId },
      companyRole: { bypassAllChecks: true },
    },
  });
  if (otherBypassMembers === 0) {
    throw new Error("The workspace must always have at least one Owner.");
  }
}

export async function updateMemberRole(organizationId: string, memberId: string, companyRoleId: string) {
  await assertNotLastBypassMember(organizationId, memberId);
  const role = await prisma.companyRole.findFirstOrThrow({
    where: { id: companyRoleId, organizationId },
  });
  return prisma.organizationMember.update({
    where: { id: memberId, organizationId },
    data: { companyRoleId: role.id },
  });
}

export async function removeMember(organizationId: string, memberId: string) {
  await assertNotLastBypassMember(organizationId, memberId);
  return prisma.organizationMember.delete({ where: { id: memberId, organizationId } });
}
