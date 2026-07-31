import { FileSpreadsheet } from "lucide-react";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getQuotationsByProject } from "@/server/quotation/service";
import { QuotationsTable } from "@/features/quotations/components/quotations-table";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalQuotationsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalPermission("quotation.view", projectId);

  const quotations = await getQuotationsByProject(organizationId, projectId);

  if (quotations.length === 0) {
    return (
      <EmptyState
        icon={<FileSpreadsheet className="size-6" />}
        title="No quotations yet"
        description="Quotations shared with you for this project will show up here."
      />
    );
  }

  return <QuotationsTable projectId={projectId} quotations={quotations} basePath="/portal" />;
}
