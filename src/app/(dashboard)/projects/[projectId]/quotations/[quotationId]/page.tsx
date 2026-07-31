import { notFound } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getQuotationById } from "@/server/quotation/service";
import { getApprovalsByQuotation } from "@/server/approval/service";
import { QuotationEditor } from "@/features/quotations/components/quotation-editor";

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; quotationId: string }>;
}) {
  const { projectId, quotationId } = await params;
  const { session, membership } = await requireProjectPermission("quotation.view", projectId);

  const quotation = await getQuotationById(membership.organizationId, quotationId);
  if (!quotation || quotation.projectId !== projectId) notFound();

  const [canUpdate, canSend, canDelete, canRequestApproval, canDecideApproval, approvals] = await Promise.all([
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "quotation.update"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "quotation.send"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "quotation.delete"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "approval.create"),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "approval.decide"),
    getApprovalsByQuotation(membership.organizationId, quotationId),
  ]);

  return (
    <QuotationEditor
      projectId={projectId}
      quotation={quotation}
      canUpdate={canUpdate}
      canSend={canSend}
      canDelete={canDelete}
      approvals={approvals}
      canRequestApproval={canRequestApproval}
      canDecideApproval={canDecideApproval}
    />
  );
}
