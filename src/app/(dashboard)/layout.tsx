import { requireSessionOrRedirect, getCurrentMembership } from "@/server/auth/session";
import { getEffectiveCompanyPermissions } from "@/server/authorization/permission-service";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/topbar";
import { CommandPalette } from "@/components/ui/command-palette";
import { PermissionsProvider } from "@/providers/permissions-provider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSessionOrRedirect();
  const membership = await getCurrentMembership(session.user.id);
  const permissions = membership
    ? await getEffectiveCompanyPermissions(session.user.id, membership.organizationId)
    : [];

  return (
    <PermissionsProvider permissions={permissions}>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar
          organizationName={membership?.organization.name ?? "Workspace"}
          organizationLogoUrl={membership?.organization.logoUrl ?? null}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar user={session.user} />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
        <CommandPalette />
      </div>
    </PermissionsProvider>
  );
}
