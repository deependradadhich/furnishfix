import { notFound } from "next/navigation";
import { Mail, Wallet, User } from "lucide-react";
import { requirePortalMember } from "@/server/auth/portal-session";
import { getProjectById } from "@/server/project/service";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StageBadge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";

export default async function PortalOverviewPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalMember(projectId);

  const project = await getProjectById(organizationId, projectId);
  if (!project) notFound();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-h3 font-semibold text-ink">Overall Progress</h2>
          <span className="text-h2 font-bold text-ink">{project.progress}%</span>
        </div>
        <ProgressBar value={project.progress} className="mb-6" />

        <h3 className="mb-3 text-h4 font-semibold text-ink">Rooms</h3>
        {project.rooms.length === 0 ? (
          <p className="text-small text-ink-muted">No rooms added yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {project.rooms.map((room) => (
              <div key={room.id} className="flex items-center justify-between gap-4 py-3">
                <span className="text-body text-ink">{room.name}</span>
                <div className="flex items-center gap-3">
                  <StageBadge stage={room.stage} />
                  <div className="w-28">
                    <ProgressBar value={room.progress} size="sm" />
                  </div>
                  <span className="w-9 text-right text-small text-ink-muted">{room.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="flex flex-col gap-3 p-5">
        <h3 className="text-h4 font-semibold text-ink">Project</h3>
        <div className="flex items-center gap-2 text-small text-ink-secondary">
          <User className="size-4 text-ink-muted" />
          {project.clientName}
        </div>
        {project.clientEmail && (
          <div className="flex items-center gap-2 text-small text-ink-secondary">
            <Mail className="size-4 text-ink-muted" />
            {project.clientEmail}
          </div>
        )}
        {project.budget !== null && (
          <div className="flex items-center gap-2 text-small text-ink-secondary">
            <Wallet className="size-4 text-ink-muted" />
            Budget: {formatCurrency(project.budget)}
          </div>
        )}
      </Card>
    </div>
  );
}
