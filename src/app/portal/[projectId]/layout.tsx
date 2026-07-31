import { notFound } from "next/navigation";
import { requirePortalMember } from "@/server/auth/portal-session";
import { getUserProjectPermissions } from "@/server/authorization/permission-service";
import { getProjectById } from "@/server/project/service";
import { StageBadge } from "@/components/ui/badge";
import { RouteTabs, type RouteTab } from "@/components/layout/route-tabs";
import { ProjectPermissionsProvider } from "@/providers/project-permissions-provider";

export default async function PortalProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { session, organizationId } = await requirePortalMember(projectId);

  const [project, permissionSet] = await Promise.all([
    getProjectById(organizationId, projectId),
    getUserProjectPermissions(session.user.id, projectId),
  ]);
  if (!project) notFound();

  const base = `/portal/${projectId}`;
  const tabs: RouteTab[] = [{ label: "Overview", href: base, exact: true }];
  if (permissionSet.has("timeline.view")) tabs.push({ label: "Timeline", href: `${base}/timeline` });
  if (permissionSet.has("document.view")) tabs.push({ label: "Documents", href: `${base}/documents` });
  if (permissionSet.has("photo.view")) tabs.push({ label: "Photos", href: `${base}/photos` });
  if (permissionSet.has("quotation.view")) tabs.push({ label: "Quotations", href: `${base}/quotations` });
  if (permissionSet.has("payment.view")) tabs.push({ label: "Payments", href: `${base}/payments` });
  if (permissionSet.has("approval.view")) tabs.push({ label: "Approvals", href: `${base}/approvals` });
  if (permissionSet.has("meeting.view")) tabs.push({ label: "Meetings", href: `${base}/meetings` });
  if (permissionSet.has("chat.view")) tabs.push({ label: "Chat", href: `${base}/chat` });

  return (
    <ProjectPermissionsProvider permissions={Array.from(permissionSet)}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-h1 font-bold text-ink">{project.name}</h1>
          <StageBadge stage={project.stage} />
        </div>
        <RouteTabs tabs={tabs} />
        <div>{children}</div>
      </div>
    </ProjectPermissionsProvider>
  );
}
