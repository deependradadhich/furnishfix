import "server-only";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/server/db/client";
import { getSession, requireAuth } from "@/server/auth/session";

/**
 * Parallel to requireOrgMember/requirePortalMember but for FurnishFix
 * platform staff, who never belong to any Organization/Project at all —
 * PlatformAdmin is a marker row exactly like OrganizationMember/ProjectMember
 * mark the other two identity tracks. Deliberately returns no organizationId
 * anywhere in this file: that absence is what makes "Super Admin never sees
 * company data" true by construction, since every org-scoped service
 * function requires one.
 */

/** For the top-level /super-admin layout: redirects to sign-in when unauthenticated. */
export async function requirePlatformSessionOrRedirect() {
  const session = await getSession();
  if (!session) redirect("/sign-in?redirect=/super-admin");
  return session;
}

/**
 * 404s (not 403) if the caller isn't a platform admin — same "don't even
 * confirm this exists" precedent as requireProjectAccess.
 */
export async function requirePlatformAdmin() {
  const session = await requireAuth();
  const admin = await prisma.platformAdmin.findUnique({ where: { userId: session.user.id } });
  if (!admin) notFound();
  return { session, admin };
}
