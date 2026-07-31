import { ClipboardList } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getBoqsByProject } from "@/server/boq/service";
import { BoqTable } from "@/features/boq/components/boq-table";
import { CreateBoqDialog } from "@/features/boq/components/create-boq-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectBoqPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("boq.view", projectId);

  const [boqs, canEdit] = await Promise.all([
    getBoqsByProject(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "boq.edit"),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        {canEdit && <CreateBoqDialog projectId={projectId} />}
      </div>

      {boqs.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="No bills of quantities yet"
          description="Build a BOQ to plan material quantities and costs before procurement."
          action={canEdit ? <CreateBoqDialog projectId={projectId} /> : undefined}
        />
      ) : (
        <BoqTable projectId={projectId} boqs={boqs} />
      )}
    </div>
  );
}
