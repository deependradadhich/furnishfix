import { prisma } from "@/server/db/client";
import { bootstrapDefaultRoles } from "@/server/authorization/service";
import { inviteMember, slugify } from "@/server/organization/service";
import { sendCompanyAdminWelcomeEmail } from "@/server/mail/service";
import type {
  SubscriptionPlan,
  OrganizationStatus,
  DemoRequestStatus,
} from "@/generated/prisma/enums";

/**
 * The only way a new Organization gets created — self-serve signup no longer
 * does this (see server/auth/auth.ts). Reuses bootstrapDefaultRoles and
 * inviteMember exactly as built for internal staff invites; the Company
 * Admin becomes the org's first Owner via the same accept-invitation flow
 * already used everywhere else, just invited by a PlatformAdmin instead of
 * an existing OrganizationMember.
 */
export interface PlatformCreateOrganizationInput {
  name: string;
  code?: string;
  plan: SubscriptionPlan;
  trialStart?: Date;
  trialEnd?: Date;
  companyAdminEmail: string;
  invitedById: string;
  /** When set, marks this demo request CONVERTED and links it to the new org — the "Convert to Customer" path. */
  demoRequestId?: string;
}

export async function platformCreateOrganization(input: PlatformCreateOrganizationInput) {
  const baseSlug = slugify(input.name);
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.organization.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const organization = await prisma.organization.create({
    data: { name: input.name, slug, code: input.code || null },
  });

  const { ownerCompanyRoleId } = await bootstrapDefaultRoles(organization.id);

  await prisma.subscription.create({
    data: {
      organizationId: organization.id,
      plan: input.plan,
      status: input.trialEnd ? "TRIAL" : "ACTIVE",
      trialStart: input.trialStart,
      trialEnd: input.trialEnd,
    },
  });

  const invitation = await inviteMember({
    organizationId: organization.id,
    email: input.companyAdminEmail,
    companyRoleId: ownerCompanyRoleId,
    invitedById: input.invitedById,
    isCompanyAdminInvite: true,
  });

  await sendCompanyAdminWelcomeEmail({
    to: input.companyAdminEmail,
    companyName: organization.name,
    verifyUrl: `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitation.token}`,
  });

  if (input.demoRequestId) {
    await prisma.demoRequest.update({
      where: { id: input.demoRequestId },
      data: { status: "CONVERTED", convertedOrganizationId: organization.id },
    });
  }

  return { organization, invitation };
}

export async function getPlatformStats() {
  const [totalCompanies, trialSubscriptions, activeSubscriptions, inactiveCompanies, pendingDemoRequests] =
    await Promise.all([
      prisma.organization.count(),
      prisma.subscription.count({ where: { status: "TRIAL" } }),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.organization.count({ where: { status: { not: "ACTIVE" } } }),
      prisma.demoRequest.count({ where: { status: "PENDING" } }),
    ]);
  return { totalCompanies, trialSubscriptions, activeSubscriptions, inactiveCompanies, pendingDemoRequests };
}

export async function getOrganizationsForPlatform() {
  return prisma.organization.findMany({
    include: { subscription: true },
    orderBy: { createdAt: "desc" },
  });
}

/** Identity + subscription only, deliberately no member/project relations — Super Admin never sees company operational data. */
export async function getOrganizationForPlatform(id: string) {
  return prisma.organization.findUniqueOrThrow({
    where: { id },
    include: { subscription: true },
  });
}

export async function updateOrganizationStatus(id: string, status: OrganizationStatus) {
  return prisma.organization.update({ where: { id }, data: { status } });
}

export async function createDemoRequest(input: {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
  companySize?: number;
  activeProjectsApprox?: number;
  preferredDate?: Date;
  preferredTime?: string;
  notes?: string;
}) {
  return prisma.demoRequest.create({ data: input });
}

export async function getDemoRequests() {
  return prisma.demoRequest.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getDemoRequest(id: string) {
  return prisma.demoRequest.findUniqueOrThrow({ where: { id } });
}

export async function updateDemoRequestStatus(
  id: string,
  status: Extract<DemoRequestStatus, "APPROVED" | "REJECTED">,
) {
  return prisma.demoRequest.update({ where: { id }, data: { status } });
}
