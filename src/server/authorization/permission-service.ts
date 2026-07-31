import "server-only";
import { cache } from "react";
import { prisma } from "@/server/db/client";
import { PERMISSION_CATALOG, type PermissionKey } from "@/lib/authorization/permissions";
import type { ProjectVisibilityScope } from "@/generated/prisma/enums";

export interface CompanyPermissionContext {
  companyRoleId: string;
  bypassAll: boolean;
  projectVisibility: ProjectVisibilityScope;
  permissions: Set<string>;
}

/** Company-level permission context for a user, or null if they aren't an org member. */
export const getUserCompanyContext = cache(
  async (userId: string, organizationId: string): Promise<CompanyPermissionContext | null> => {
    const membership = await prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId } },
      include: { companyRole: { include: { permissions: { include: { permission: true } } } } },
    });
    if (!membership) return null;

    return {
      companyRoleId: membership.companyRole.id,
      bypassAll: membership.companyRole.bypassAllChecks,
      projectVisibility: membership.companyRole.projectVisibility,
      permissions: new Set(membership.companyRole.permissions.map((p) => p.permission.key)),
    };
  },
);

/** Project-level permission set for a user on one project, via their ProjectMember row (empty if none). */
export const getUserProjectPermissions = cache(async (userId: string, projectId: string): Promise<Set<string>> => {
  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    include: { projectRole: { include: { permissions: { include: { permission: true } } } } },
  });
  if (!member) return new Set();
  return new Set(member.projectRole.permissions.map((p) => p.permission.key));
});

export async function hasCompanyPermission(
  userId: string,
  organizationId: string,
  key: PermissionKey,
): Promise<boolean> {
  const ctx = await getUserCompanyContext(userId, organizationId);
  if (!ctx) return false;
  if (ctx.bypassAll) return true;
  return ctx.permissions.has(key);
}

/** Can this user even open/see this project? (Distinct from what they can *do* inside it.) */
export async function hasProjectAccess(userId: string, organizationId: string, projectId: string): Promise<boolean> {
  const ctx = await getUserCompanyContext(userId, organizationId);
  if (!ctx) return false;
  if (ctx.bypassAll || ctx.projectVisibility === "ALL_PROJECTS") return true;

  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });
  return !!member;
}

export async function hasProjectPermission(
  userId: string,
  organizationId: string,
  projectId: string,
  key: PermissionKey,
): Promise<boolean> {
  const ctx = await getUserCompanyContext(userId, organizationId);
  if (!ctx) return false;
  if (ctx.bypassAll) return true;

  if (ctx.permissions.has(key)) return true;
  const projectPermissions = await getUserProjectPermissions(userId, projectId);
  return projectPermissions.has(key);
}

/** Flat permission key list for feeding PermissionsProvider (client-side UI hiding only). */
export async function getEffectiveCompanyPermissions(userId: string, organizationId: string): Promise<string[]> {
  const ctx = await getUserCompanyContext(userId, organizationId);
  if (!ctx) return [];
  if (ctx.bypassAll) return PERMISSION_CATALOG.map((p) => p.key);
  return Array.from(ctx.permissions);
}

/** Flat merged company+project permission key list for feeding ProjectPermissionsProvider. */
export async function getEffectiveProjectPermissions(
  userId: string,
  organizationId: string,
  projectId: string,
): Promise<string[]> {
  const ctx = await getUserCompanyContext(userId, organizationId);
  if (!ctx) return [];
  if (ctx.bypassAll) return PERMISSION_CATALOG.map((p) => p.key);

  const projectPermissions = await getUserProjectPermissions(userId, projectId);
  return Array.from(new Set([...ctx.permissions, ...projectPermissions]));
}

/** All project ids this user may see: every org project for ALL_PROJECTS/bypass roles, else only their ProjectMember projects. */
export async function getVisibleProjectIds(userId: string, organizationId: string): Promise<string[] | "ALL"> {
  const ctx = await getUserCompanyContext(userId, organizationId);
  if (!ctx) return [];
  if (ctx.bypassAll || ctx.projectVisibility === "ALL_PROJECTS") return "ALL";

  const memberships = await prisma.projectMember.findMany({
    where: { userId, project: { organizationId } },
    select: { projectId: true },
  });
  return memberships.map((m) => m.projectId);
}
