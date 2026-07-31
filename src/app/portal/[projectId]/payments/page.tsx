import { Wallet } from "lucide-react";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getPaymentsByProject } from "@/server/payment/service";
import { PaymentsTable } from "@/features/payments/components/payments-table";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalPaymentsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalPermission("payment.view", projectId);

  const payments = await getPaymentsByProject(organizationId, projectId);

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={<Wallet className="size-6" />}
        title="No payments recorded yet"
        description="Payment records for this project will show up here."
      />
    );
  }

  return <PaymentsTable projectId={projectId} payments={payments} canManage={false} />;
}
