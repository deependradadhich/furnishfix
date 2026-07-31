import { FileSpreadsheet } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getQuotationsByProject } from "@/server/quotation/service";
import { QuotationsTable } from "@/features/quotations/components/quotations-table";
import { CreateQuotationDialog } from "@/features/quotations/components/create-quotation-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectQuotationsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("quotation.view", projectId);

  const [quotations, canCreate] = await Promise.all([
    getQuotationsByProject(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "quotation.create"),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        {canCreate && <CreateQuotationDialog projectId={projectId} />}
      </div>

      {quotations.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet className="size-6" />}
          title="No quotations yet"
          description="Build a line-item quotation for this project and send it to the client."
          action={canCreate ? <CreateQuotationDialog projectId={projectId} /> : undefined}
        />
      ) : (
        <QuotationsTable projectId={projectId} quotations={quotations} />
      )}
    </div>
  );
}
