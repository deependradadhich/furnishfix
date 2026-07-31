import { prisma } from "@/server/db/client";
import { PERMISSION_CATALOG } from "@/lib/authorization/permissions";
import { COMPANY_ROLE_DEFINITIONS, PROJECT_ROLE_DEFINITIONS } from "@/lib/authorization/roles";

/** Idempotent — safe to call on every org bootstrap. Ensures the global Permission catalog exists. */
async function ensurePermissionCatalog() {
  await prisma.$transaction(
    PERMISSION_CATALOG.map((p) =>
      prisma.permission.upsert({
        where: { key: p.key },
        create: p,
        update: { module: p.module, action: p.action, description: p.description },
      }),
    ),
  );
}

/**
 * Seeds the default Company Roles + Project Roles (and their permission
 * assignments) for a brand-new organization. Called from the Better Auth
 * signup hook so every new org has a fully working role set immediately.
 * Returns the id of the seeded Owner CompanyRole.
 */
export async function bootstrapDefaultRoles(organizationId: string): Promise<{ ownerCompanyRoleId: string }> {
  await ensurePermissionCatalog();

  const allPermissions = await prisma.permission.findMany();
  const permissionIdByKey = new Map(allPermissions.map((p) => [p.key, p.id]));

  let ownerCompanyRoleId: string | null = null;

  for (const def of COMPANY_ROLE_DEFINITIONS) {
    const role = await prisma.companyRole.create({
      data: {
        organizationId,
        key: def.key,
        name: def.name,
        description: def.description,
        isSystem: true,
        bypassAllChecks: def.bypassAllChecks,
        projectVisibility: def.projectVisibility,
        permissions: {
          create: def.permissions
            .map((key) => permissionIdByKey.get(key))
            .filter((id): id is string => !!id)
            .map((permissionId) => ({ permissionId })),
        },
      },
    });
    if (def.key === "OWNER") ownerCompanyRoleId = role.id;
  }

  for (const def of PROJECT_ROLE_DEFINITIONS) {
    await prisma.projectRole.create({
      data: {
        organizationId,
        key: def.key,
        name: def.name,
        description: def.description,
        isSystem: true,
        permissions: {
          create: def.permissions
            .map((key) => permissionIdByKey.get(key))
            .filter((id): id is string => !!id)
            .map((permissionId) => ({ permissionId })),
        },
      },
    });
  }

  if (!ownerCompanyRoleId) {
    throw new Error("Failed to bootstrap Owner company role.");
  }
  return { ownerCompanyRoleId };
}

/**
 * Additive-only sync: for every org's `isSystem` roles, adds any permission
 * links present in the current COMPANY_ROLE_DEFINITIONS/PROJECT_ROLE_DEFINITIONS
 * but missing in the database. Never removes a link, so it's safe to run
 * repeatedly and won't clobber any future manual customization of a role's
 * permissions. This is how new permissions (e.g. an added module) reach
 * organizations that were bootstrapped before that permission existed —
 * `bootstrapDefaultRoles` only runs once, at org creation.
 */
export async function syncSystemRolePermissions() {
  await ensurePermissionCatalog();

  const allPermissions = await prisma.permission.findMany();
  const permissionIdByKey = new Map(allPermissions.map((p) => [p.key, p.id]));

  let companyRoleLinksAdded = 0;
  const companyRoles = await prisma.companyRole.findMany({ where: { isSystem: true } });
  for (const role of companyRoles) {
    const def = COMPANY_ROLE_DEFINITIONS.find((d) => d.key === role.key);
    if (!def) continue;
    const permissionIds = def.permissions
      .map((key) => permissionIdByKey.get(key))
      .filter((id): id is string => !!id);
    const result = await prisma.companyRolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ companyRoleId: role.id, permissionId })),
      skipDuplicates: true,
    });
    companyRoleLinksAdded += result.count;
  }

  let projectRoleLinksAdded = 0;
  const projectRoles = await prisma.projectRole.findMany({ where: { isSystem: true } });
  for (const role of projectRoles) {
    const def = PROJECT_ROLE_DEFINITIONS.find((d) => d.key === role.key);
    if (!def) continue;
    const permissionIds = def.permissions
      .map((key) => permissionIdByKey.get(key))
      .filter((id): id is string => !!id);
    const result = await prisma.projectRolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ projectRoleId: role.id, permissionId })),
      skipDuplicates: true,
    });
    projectRoleLinksAdded += result.count;
  }

  return { companyRoleLinksAdded, projectRoleLinksAdded };
}

export async function getCompanyRoles(organizationId: string) {
  return prisma.companyRole.findMany({
    where: { organizationId },
    orderBy: { createdAt: "asc" },
  });
}

export async function getProjectRoles(organizationId: string) {
  return prisma.projectRole.findMany({
    where: { organizationId },
    orderBy: { createdAt: "asc" },
  });
}
