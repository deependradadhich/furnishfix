import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { requireOrgMember } from "@/server/auth/session";
import { getProjects } from "@/server/project/service";
import { getVisibleProjectIds, hasCompanyPermission } from "@/server/authorization/permission-service";
import { ProjectCard } from "@/components/dashboard/project-card";
import { CreateProjectDialog } from "@/features/projects/components/create-project-dialog";
import { EmptyState } from "@/components/common/empty-state";

export const metadata: Metadata = { title: "Projects — FurnishFix" };

export default async function ProjectsPage() {
  const { session, membership } = await requireOrgMember();
  const [visibleProjectIds, canCreate] = await Promise.all([
    getVisibleProjectIds(session.user.id, membership.organizationId),
    hasCompanyPermission(session.user.id, membership.organizationId, "project.create"),
  ]);
  const projects = await getProjects(membership.organizationId, { visibleProjectIds });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-ink">Projects</h1>
          <p className="text-body text-ink-muted">
            {projects.length} active {projects.length === 1 ? "project" : "projects"}
          </p>
        </div>
        {canCreate && <CreateProjectDialog />}
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="size-6" />}
          title="No projects yet"
          description={
            canCreate
              ? "Create your first project to get started. Add rooms, assign your team, and track everything in one place."
              : "You haven't been added to any projects yet. Ask your project manager to add you."
          }
          action={canCreate ? <CreateProjectDialog /> : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
