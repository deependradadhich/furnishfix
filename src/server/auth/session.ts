import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/client";
import {
  hasCompanyPermission,
  hasProjectAccess,
  hasProjectPermission,
} from "@/server/authorization/permission-service";
import type { PermissionKey } from "@/lib/authorization/permissions";

export class AuthError extends Error {}
export class ForbiddenError extends Error {}

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/** For Server Components / pages: redirects to sign-in when unauthenticated. */
export async function requireSessionOrRedirect() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

/** For server actions / services: throws instead of redirecting. */
export async function requireAuth() {
  const session = await getSession();
  if (!session) throw new AuthError("You must be signed in.");
  return session;
}

export const getCurrentMembership = cache(async (userId: string) => {
  return prisma.organizationMember.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: { organization: true },
  });
});

/** Every org-scoped server action should call this before touching Prisma. */
export async function requireOrgMember() {
  const session = await requireAuth();
  const membership = await getCurrentMembership(session.user.id);
  if (!membership) throw new AuthError("You are not part of an organization.");
  return { session, membership };
}

/** Company-level permission guard (Settings, invitations, member management, etc.). */
export async function requireCompanyPermission(key: PermissionKey) {
  const ctx = await requireOrgMember();
  const allowed = await hasCompanyPermission(ctx.session.user.id, ctx.membership.organizationId, key);
  if (!allowed) {
    throw new ForbiddenError("You do not have permission to perform this action.");
  }
  return ctx;
}

/**
 * Project-level permission guard: checks project *access* first (visibility —
 * 404s rather than 403s so unauthorized users can't probe which project ids
 * exist), then the merged company+project permission set for `key`.
 */
export async function requireProjectPermission(key: PermissionKey, projectId: string) {
  const ctx = await requireOrgMember();
  const { session, membership } = ctx;

  const canAccess = await hasProjectAccess(session.user.id, membership.organizationId, projectId);
  if (!canAccess) notFound();

  const allowed = await hasProjectPermission(session.user.id, membership.organizationId, projectId, key);
  if (!allowed) {
    throw new ForbiddenError("You do not have permission to perform this action.");
  }
  return ctx;
}

/** Just the visibility check, for pages that need to gate rendering without a specific action permission. */
export async function requireProjectAccess(projectId: string) {
  const ctx = await requireOrgMember();
  const canAccess = await hasProjectAccess(ctx.session.user.id, ctx.membership.organizationId, projectId);
  if (!canAccess) notFound();
  return ctx;
}
