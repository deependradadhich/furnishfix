import { notFound } from "next/navigation";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getUserProjectPermissions } from "@/server/authorization/permission-service";
import { getQuotationById } from "@/server/quotation/service";
import { getApprovalsByQuotation } from "@/server/approval/service";
import { QuotationEditor } from "@/features/quotations/components/quotation-editor";

export default async function PortalQuotationDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; quotationId: string }>;
}) {
  const { projectId, quotationId } = await params;
  const { session, organizationId } = await requirePortalPermission("quotation.view", projectId);

  const quotation = await getQuotationById(organizationId, quotationId);
  if (!quotation || quotation.projectId !== projectId) notFound();

  const [permissions, approvals] = await Promise.all([
    getUserProjectPermissions(session.user.id, projectId),
    getApprovalsByQuotation(organizationId, quotationId),
  ]);

  return (
    <QuotationEditor
      projectId={projectId}
      quotation={quotation}
      canUpdate={false}
      canSend={false}
      canDelete={false}
      approvals={approvals}
      canRequestApproval={false}
      canDecideApproval={permissions.has("approval.decide")}
    />
  );
}
