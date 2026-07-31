import { notFound } from "next/navigation";
import { requireProjectAccess } from "@/server/auth/session";
import { getProjectById } from "@/server/project/service";
import {
  hasProjectPermission,
  getEffectiveProjectPermissions,
} from "@/server/authorization/permission-service";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StageBadge } from "@/components/ui/badge";
import { RouteTabs, type RouteTab } from "@/components/layout/route-tabs";
import { ProjectActionsMenu } from "@/features/projects/components/project-actions-menu";
import { ProjectPermissionsProvider } from "@/providers/project-permissions-provider";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectAccess(projectId);
  const project = await getProjectById(membership.organizationId, projectId);

  if (!project) notFound();

  const [
    canManage,
    canDelete,
    canViewQuotations,
    canViewPurchaseOrders,
    canViewPayments,
    canViewTimeline,
    canViewBoq,
    canViewPhotos,
    canViewMeetings,
    canViewChat,
    canViewReports,
    permissions,
  ] = await Promise.all([
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "project.update"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "project.delete"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "quotation.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "vendor.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "payment.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "timeline.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "boq.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "photo.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "meeting.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "chat.view"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "report.view"),
    getEffectiveProjectPermissions(session.user.id, membership.organizationId, projectId),
  ]);

  const base = `/projects/${projectId}`;

  const tabs: RouteTab[] = [
    { label: "Overview", href: base, exact: true },
    { label: "Rooms", href: `${base}/rooms`, count: project._count.rooms },
    { label: "Tasks", href: `${base}/tasks`, count: project._count.tasks },
    { label: "Files", href: `${base}/files`, count: project._count.attachments },
    { label: "Team", href: `${base}/team` },
  ];
  if (canViewQuotations) tabs.push({ label: "Quotations", href: `${base}/quotations` });
  if (canViewPurchaseOrders) tabs.push({ label: "Purchase Orders", href: `${base}/purchase-orders` });
  if (canViewPayments) tabs.push({ label: "Payments", href: `${base}/payments` });
  if (canViewBoq) tabs.push({ label: "BOQ", href: `${base}/boq` });
  if (canViewTimeline) tabs.push({ label: "Timeline", href: `${base}/timeline` });
  if (canViewPhotos) tabs.push({ label: "Photos", href: `${base}/photos` });
  if (canViewMeetings) tabs.push({ label: "Meetings", href: `${base}/meetings` });
  if (canViewChat) tabs.push({ label: "Chat", href: `${base}/chat` });
  if (canViewReports) tabs.push({ label: "Reports", href: `${base}/reports` });

  return (
    <ProjectPermissionsProvider permissions={permissions}>
      <div className="flex flex-col gap-5">
        <Breadcrumbs items={[{ label: "Projects", href: "/projects" }, { label: project.name }]} />

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-h1 font-bold text-ink">{project.name}</h1>
              <StageBadge stage={project.stage} />
              {project.archivedAt && (
                <span className="rounded-badge bg-background px-2.5 py-1 text-small text-ink-muted">
                  Archived
                </span>
              )}
            </div>
            <p className="text-body text-ink-muted">
              {project.clientName}
              {project.location ? ` · ${project.location}` : ""}
            </p>
          </div>
          <ProjectActionsMenu project={project} canManage={canManage} canDelete={canDelete} />
        </div>

        <RouteTabs tabs={tabs} />

        <div>{children}</div>
      </div>
    </ProjectPermissionsProvider>
  );
}
