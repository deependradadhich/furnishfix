import { Wallet } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getPaymentsByProject } from "@/server/payment/service";
import { getQuotationsByProject } from "@/server/quotation/service";
import { getPurchaseOrdersByProject } from "@/server/purchase-order/service";
import { PaymentsTable } from "@/features/payments/components/payments-table";
import { PaymentFormDialog } from "@/features/payments/components/payment-form-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectPaymentsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("payment.view", projectId);

  const [payments, canManage, quotations, purchaseOrders] = await Promise.all([
    getPaymentsByProject(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "payment.manage"),
    getQuotationsByProject(membership.organizationId, projectId),
    getPurchaseOrdersByProject(membership.organizationId, projectId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        {canManage && (
          <PaymentFormDialog projectId={projectId} quotations={quotations} purchaseOrders={purchaseOrders} />
        )}
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={<Wallet className="size-6" />}
          title="No payments recorded yet"
          description="Record client payments received and vendor payments made against this project."
          action={
            canManage ? (
              <PaymentFormDialog projectId={projectId} quotations={quotations} purchaseOrders={purchaseOrders} />
            ) : undefined
          }
        />
      ) : (
        <PaymentsTable projectId={projectId} payments={payments} canManage={canManage} />
      )}
    </div>
  );
}
