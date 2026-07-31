import { ClipboardCheck } from "lucide-react";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getApprovalsByProject } from "@/server/approval/service";
import { Card } from "@/components/ui/card";
import { ApprovalStatusBadge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/format";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalApprovalsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalPermission("approval.view", projectId);

  const approvals = await getApprovalsByProject(organizationId, projectId);

  if (approvals.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardCheck className="size-6" />}
        title="No approval requests yet"
        description="Requests that need your sign-off will show up here."
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {approvals.map((a) => (
        <Card key={a.id} className="flex items-start justify-between gap-3 p-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-body font-medium text-ink">{a.title}</p>
              <ApprovalStatusBadge status={a.status} />
            </div>
            {a.description && <p className="mt-1 text-small text-ink-secondary">{a.description}</p>}
            <p className="mt-1.5 text-caption text-ink-muted">
              Requested by {a.requestedBy.name} · {formatRelativeTime(a.createdAt)}
              {a.decidedBy && a.decidedAt && (
                <> · Decided by {a.decidedBy.name} · {formatRelativeTime(a.decidedAt)}</>
              )}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
