import { prisma } from "@/server/db/client";
import { bootstrapDefaultRoles } from "@/server/authorization/service";
import { inviteMember, slugify } from "@/server/organization/service";
import type { SubscriptionPlan } from "@/generated/prisma/enums";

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
  });

  return { organization, invitation };
}
