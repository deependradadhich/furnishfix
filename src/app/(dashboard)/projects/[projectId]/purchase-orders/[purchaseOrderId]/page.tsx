import { notFound } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getPurchaseOrderById } from "@/server/purchase-order/service";
import { PurchaseOrderEditor } from "@/features/purchase-orders/components/purchase-order-editor";

export default async function PurchaseOrderDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; purchaseOrderId: string }>;
}) {
  const { projectId, purchaseOrderId } = await params;
  const { session, membership } = await requireProjectPermission("vendor.view", projectId);

  const order = await getPurchaseOrderById(membership.organizationId, purchaseOrderId);
  if (!order || order.projectId !== projectId) notFound();

  const canManage = await hasProjectPermission(
    session.user.id,
    membership.organizationId,
    projectId,
    "vendor.manage",
  );

  return <PurchaseOrderEditor projectId={projectId} order={order} canManage={canManage} />;
}
