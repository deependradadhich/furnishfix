import { redirect } from "next/navigation";
import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { requirePortalSessionOrRedirect } from "@/server/auth/portal-session";
import { getPortalProjectsForUser } from "@/server/portal/service";
import { Card } from "@/components/ui/card";
import { StageBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalPage() {
  const session = await requirePortalSessionOrRedirect();
  const projects = await getPortalProjectsForUser(session.user.id);

  if (projects.length === 1) {
    redirect(`/portal/${projects[0].projectId}`);
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<FolderKanban className="size-6" />}
        title="No projects yet"
        description="You haven't been added to any projects. Ask your interior designer to invite you."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-h1 font-bold text-ink">Your Projects</h1>
        <p className="text-body text-ink-muted">Pick a project to view its progress.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <Link key={p.projectId} href={`/portal/${p.projectId}`}>
            <Card className="flex flex-col gap-2 p-5 transition-shadow hover:shadow-elevated">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-h4 font-semibold text-ink">{p.projectName}</h2>
                <StageBadge stage={p.stage} />
              </div>
              <p className="text-small text-ink-muted">{p.clientName}</p>
              <p className="text-caption text-ink-muted">Your role: {p.roleName}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
