import { Users } from "lucide-react";
import { requireOrgMember } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getProjectMembers } from "@/server/project/member-service";
import { getOrganizationMembersLite } from "@/server/organization/service";
import { getProjectRoles } from "@/server/authorization/service";
import { TeamMembersTable } from "@/features/projects/components/team-members-table";
import { AddTeamMemberDialog } from "@/features/projects/components/add-team-member-dialog";
import { InviteExternalContactDialog } from "@/features/projects/components/invite-external-contact-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectTeamPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { session, membership } = await requireOrgMember();

  const [canManage, members, orgMembers, projectRoles] = await Promise.all([
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "project.manageTeam"),
    getProjectMembers(projectId),
    getOrganizationMembersLite(membership.organizationId),
    getProjectRoles(membership.organizationId),
  ]);

  const memberUserIds = new Set(members.map((m) => m.user.id));
  const candidates = orgMembers.filter((m) => !memberUserIds.has(m.id));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end gap-2">
        {canManage && (
          <>
            <InviteExternalContactDialog projectId={projectId} projectRoles={projectRoles} />
            <AddTeamMemberDialog projectId={projectId} candidates={candidates} projectRoles={projectRoles} />
          </>
        )}
      </div>

      {members.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="No team members yet"
          description="Add people to this project with a project-specific role — they'll only see this project, not the rest of the workspace."
          action={
            canManage ? (
              <AddTeamMemberDialog projectId={projectId} candidates={candidates} projectRoles={projectRoles} />
            ) : undefined
          }
        />
      ) : (
        <TeamMembersTable
          projectId={projectId}
          members={members}
          canManage={canManage}
          assignableRoles={projectRoles}
        />
      )}
    </div>
  );
}
