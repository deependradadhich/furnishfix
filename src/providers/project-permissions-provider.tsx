"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PermissionKey } from "@/lib/authorization/permissions";

const ProjectPermissionsContext = createContext<Set<string> | null>(null);

/**
 * Seeded once (server-side) in the project layout with the merged
 * company+project permission set for that specific project. Same UI-hiding-
 * only convenience as PermissionsProvider — backend re-checks regardless.
 */
export function ProjectPermissionsProvider({
  permissions,
  children,
}: {
  permissions: string[];
  children: ReactNode;
}) {
  return (
    <ProjectPermissionsContext.Provider value={new Set(permissions)}>
      {children}
    </ProjectPermissionsContext.Provider>
  );
}

export function useHasProjectPermission(key: PermissionKey): boolean {
  const permissions = useContext(ProjectPermissionsContext);
  return permissions?.has(key) ?? false;
}
