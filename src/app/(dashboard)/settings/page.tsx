import type { Metadata } from "next";
import { requireOrgMember } from "@/server/auth/session";
import { getOrganizationWithMembers } from "@/server/organization/service";
import { getCompanyRoles } from "@/server/authorization/service";
import { hasCompanyPermission } from "@/server/authorization/permission-service";
import { OrganizationNameForm } from "@/features/organizations/components/organization-name-form";
import { OrganizationLogoForm } from "@/features/organizations/components/organization-logo-form";
import { InviteMemberDialog } from "@/features/organizations/components/invite-member-dialog";
import { MembersTable } from "@/features/organizations/components/members-table";

export const metadata: Metadata = { title: "Settings — FurnishFix" };

export default async function SettingsPage() {
  const { session, membership } = await requireOrgMember();
  const [organization, companyRoles, canManageSettings, canManageMembers] = await Promise.all([
    getOrganizationWithMembers(membership.organizationId),
    getCompanyRoles(membership.organizationId),
    hasCompanyPermission(session.user.id, membership.organizationId, "settings.manage"),
    hasCompanyPermission(session.user.id, membership.organizationId, "employee.manage"),
  ]);

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-h1 font-bold text-ink">Settings</h1>
        <p className="text-body text-ink-muted">Manage your workspace and team.</p>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-h3 font-semibold text-ink">Workspace</h2>
        <div className="rounded-card border border-border bg-surface p-5">
          <OrganizationNameForm initialName={organization.name} disabled={!canManageSettings} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-h3 font-semibold text-ink">Branding</h2>
        <div className="rounded-card border border-border bg-surface p-5">
          <OrganizationLogoForm initialLogoUrl={organization.logoUrl} disabled={!canManageSettings} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-h3 font-semibold text-ink">Team members</h2>
          {canManageMembers && <InviteMemberDialog companyRoles={companyRoles} />}
        </div>
        <MembersTable
          members={organization.members}
          invitations={organization.invitations}
          currentUserId={session.user.id}
          canManage={canManageMembers}
          assignableRoles={companyRoles.filter((r) => !r.bypassAllChecks)}
        />
      </section>
    </div>
  );
}
