import { notFound } from "next/navigation";
import Link from "next/link";
import { Mail, Wallet, User, DoorOpen } from "lucide-react";
import { requireOrgMember } from "@/server/auth/session";
import { getProjectById } from "@/server/project/service";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StageBadge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { membership } = await requireOrgMember();
  const project = await getProjectById(membership.organizationId, projectId);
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
              <Link
                key={room.id}
                href={`/projects/${project.id}/rooms/${room.id}`}
                className="flex items-center justify-between gap-4 py-3 hover:opacity-80"
              >
                <div className="flex items-center gap-2 text-body text-ink">
                  <DoorOpen className="size-4 text-ink-muted" />
                  {room.name}
                </div>
                <div className="flex items-center gap-3">
                  <StageBadge stage={room.stage} />
                  <div className="w-28">
                    <ProgressBar value={room.progress} size="sm" />
                  </div>
                  <span className="w-9 text-right text-small text-ink-muted">{room.progress}%</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <div className="flex flex-col gap-4">
        <Card className="flex flex-col gap-3 p-5">
          <h3 className="text-h4 font-semibold text-ink">Client</h3>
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
              {formatCurrency(project.budget)}
            </div>
          )}
        </Card>

        <Card className="flex flex-col gap-3 p-5">
          <h3 className="text-h4 font-semibold text-ink">Details</h3>
          <div className="flex items-center justify-between text-small">
            <span className="text-ink-muted">Created by</span>
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <Avatar name={project.createdBy.name} image={project.createdBy.image} size="xs" />
              {project.createdBy.name}
            </span>
          </div>
          <div className="flex items-center justify-between text-small">
            <span className="text-ink-muted">Created</span>
            <span className="text-ink-secondary">{formatDate(project.createdAt)}</span>
          </div>
          <div className="flex items-center justify-between text-small">
            <span className="text-ink-muted">Last updated</span>
            <span className="text-ink-secondary">{formatDate(project.updatedAt)}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
