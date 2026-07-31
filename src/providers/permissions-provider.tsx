"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PermissionKey } from "@/lib/authorization/permissions";

const PermissionsContext = createContext<Set<string> | null>(null);

/**
 * Seeded once (server-side) in the dashboard layout with the current user's
 * company-level permission set, so nested Client Components can check
 * permissions without prop-drilling. This is a UI-hiding convenience only —
 * every server action re-checks permissions regardless (see session.ts).
 */
export function PermissionsProvider({
  permissions,
  children,
}: {
  permissions: string[];
  children: ReactNode;
}) {
  return (
    <PermissionsContext.Provider value={new Set(permissions)}>{children}</PermissionsContext.Provider>
  );
}

export function useHasCompanyPermission(key: PermissionKey): boolean {
  const permissions = useContext(PermissionsContext);
  return permissions?.has(key) ?? false;
}
