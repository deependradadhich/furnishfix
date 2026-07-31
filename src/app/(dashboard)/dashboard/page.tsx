import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FolderKanban } from "lucide-react";
import { requireSessionOrRedirect, getCurrentMembership } from "@/server/auth/session";
import { getProjects } from "@/server/project/service";
import { getVisibleProjectIds, hasCompanyPermission } from "@/server/authorization/permission-service";
import { prisma } from "@/server/db/client";
import { ProjectCard } from "@/components/dashboard/project-card";
import { CreateProjectDialog } from "@/features/projects/components/create-project-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Dashboard — FurnishFix" };

export default async function DashboardPage() {
  const session = await requireSessionOrRedirect();
  // No CompanyRole at all means this is either a platform admin (no tenant
  // membership at all, ever) or a portal-only Customer/Vendor contact
  // (external, project-scoped access only) — /dashboard requires a company
  // membership, so send each to their actual home instead of letting
  // requireOrgMember throw a crash screen. Platform admin takes priority: it's
  // the more specific identity, and such a user has no projects to fall
  // through to on /portal either.
  const membership = await getCurrentMembership(session.user.id);
  if (!membership) {
    const platformAdmin = await prisma.platformAdmin.findUnique({ where: { userId: session.user.id } });
    if (platformAdmin) redirect("/super-admin");
    redirect("/portal");
  }

  const [visibleProjectIds, canCreate] = await Promise.all([
    getVisibleProjectIds(session.user.id, membership.organizationId),
    hasCompanyPermission(session.user.id, membership.organizationId, "project.create"),
  ]);
  const projects = await getProjects(membership.organizationId, { visibleProjectIds });

  const activeCount = projects.length;
  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0;
  const totalTasks = projects.reduce((sum, p) => sum + p.tasksCount, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">
          Welcome back, {session.user.name.split(" ")[0]}
        </h1>
        <p className="text-body text-ink-muted">
          Here&apos;s what&apos;s happening across your projects.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-small text-ink-muted">Active Projects</p>
          <p className="mt-1 text-h1 font-bold text-ink">{activeCount}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Average Progress</p>
          <p className="mt-1 text-h1 font-bold text-ink">{avgProgress}%</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Open Tasks</p>
          <p className="mt-1 text-h1 font-bold text-ink">{totalTasks}</p>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-h3 font-semibold text-ink">Recent Projects</h2>
          {projects.length > 0 && canCreate && <CreateProjectDialog />}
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
            {projects.slice(0, 6).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
