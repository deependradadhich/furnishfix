import type { ReactNode } from "react";

/** Presentational-only conditional render. The `can` boolean must come from a server-computed permission check. */
export function PermissionGate({ can, children }: { can: boolean; children: ReactNode }) {
  if (!can) return null;
  return <>{children}</>;
}
