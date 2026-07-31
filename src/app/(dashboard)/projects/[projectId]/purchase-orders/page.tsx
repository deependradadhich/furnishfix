import { ShoppingCart } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getPurchaseOrdersByProject } from "@/server/purchase-order/service";
import { getVendors } from "@/server/vendor/service";
import { PurchaseOrdersTable } from "@/features/purchase-orders/components/purchase-orders-table";
import { CreatePurchaseOrderDialog } from "@/features/purchase-orders/components/create-purchase-order-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectPurchaseOrdersPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("vendor.view", projectId);

  const [orders, canManage, vendors] = await Promise.all([
    getPurchaseOrdersByProject(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "vendor.manage"),
    getVendors(membership.organizationId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        {canManage && <CreatePurchaseOrderDialog projectId={projectId} vendors={vendors} />}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="size-6" />}
          title="No purchase orders yet"
          description="Create a purchase order against a vendor to track what's been ordered."
          action={canManage ? <CreatePurchaseOrderDialog projectId={projectId} vendors={vendors} /> : undefined}
        />
      ) : (
        <PurchaseOrdersTable projectId={projectId} orders={orders} />
      )}
    </div>
  );
}
