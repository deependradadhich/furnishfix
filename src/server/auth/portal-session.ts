import "server-only";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/server/db/client";
import {
  getSession,
  requireAuth,
  getCurrentMembership,
  requireProjectPermission,
  ForbiddenError,
} from "@/server/auth/session";
import { getUserProjectPermissions, hasProjectPermission } from "@/server/authorization/permission-service";
import type { PermissionKey } from "@/lib/authorization/permissions";

/**
 * Parallel to requireOrgMember/requireProjectAccess but for external Customer/
 * Vendor contacts, who by design have a ProjectMember row and never a
 * CompanyRole/OrganizationMember row. requireOrgMember (and everything that
 * calls it) hard-requires an OrganizationMember before it'll even look at
 * ProjectMember, so these personas can't use it. This path never touches
 * OrganizationMember at all — organizationId comes from ProjectMember's
 * Project relation instead.
 */

/** For the top-level /portal layout: redirects to sign-in when unauthenticated. */
export async function requirePortalSessionOrRedirect() {
  const session = await getSession();
  if (!session) redirect("/sign-in?redirect=/portal");
  return session;
}

/** Project-membership guard: 404s (not 403) if the user isn't a member of this project — same precedent as requireProjectAccess. */
export async function requirePortalMember(projectId: string) {
  const session = await requireAuth();
  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: session.user.id } },
    include: { project: { select: { organizationId: true } }, projectRole: true },
  });
  if (!member) notFound();
  return { session, projectId, organizationId: member.project.organizationId, member };
}

export async function requirePortalPermission(key: PermissionKey, projectId: string) {
  const ctx = await requirePortalMember(projectId);
  const permissions = await getUserProjectPermissions(ctx.session.user.id, projectId);
  if (!permissions.has(key)) {
    throw new ForbiddenError("You do not have permission to perform this action.");
  }
  return ctx;
}

/**
 * For endpoints reachable by both internal staff and portal users (currently
 * just the shared file upload route) — tries the internal OrganizationMember
 * path first (unchanged, reuses requireProjectPermission as-is), falls back
 * to the portal path when there's no OrganizationMember at all.
 */
export async function requireProjectPermissionAnyPath(key: PermissionKey, projectId: string) {
  const session = await requireAuth();
  const membership = await getCurrentMembership(session.user.id);
  if (membership) {
    await requireProjectPermission(key, projectId);
    return { session, organizationId: membership.organizationId };
  }
  const ctx = await requirePortalPermission(key, projectId);
  return { session, organizationId: ctx.organizationId };
}

/**
 * Boolean-returning variant for pages that don't know a resource's projectId
 * until after an initial fetch (the Quotation/BOQ print pages) — checks
 * permission without assuming which auth path applies.
 */
export async function hasProjectPermissionAnyPath(
  userId: string,
  projectId: string,
  key: PermissionKey,
): Promise<boolean> {
  const membership = await getCurrentMembership(userId);
  if (membership) {
    return hasProjectPermission(userId, membership.organizationId, projectId, key);
  }
  const permissions = await getUserProjectPermissions(userId, projectId);
  return permissions.has(key);
}
