"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PurchaseOrderStatusBadge } from "@/components/ui/badge";
import { POLineItemDialog } from "@/features/purchase-orders/components/po-line-item-dialog";
import {
  updatePurchaseOrderAction,
  deletePurchaseOrderAction,
  addPOLineItemAction,
  updatePOLineItemAction,
  deletePOLineItemAction,
} from "@/features/purchase-orders/actions/manage-purchase-order";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/stores/toast-store";
import type { PurchaseOrderStatus } from "@/generated/prisma/enums";
import type { POLineItemInput } from "@/features/purchase-orders/validations/purchase-order";

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

const NEXT_STATUS: Record<PurchaseOrderStatus, PurchaseOrderStatus | null> = {
  DRAFT: "SENT",
  SENT: "CONFIRMED",
  CONFIRMED: "DELIVERED",
  DELIVERED: null,
  CANCELLED: null,
};

const NEXT_STATUS_LABEL: Record<string, string> = {
  SENT: "Send to Vendor",
  CONFIRMED: "Mark Confirmed",
  DELIVERED: "Mark Delivered",
};

export interface PurchaseOrderEditorData {
  id: string;
  title: string;
  status: PurchaseOrderStatus;
  total: number;
  lineItems: LineItem[];
  vendor: { id: string; name: string; contactName: string | null; email: string | null; phone: string | null };
  createdBy: { name: string };
}

export function PurchaseOrderEditor({
  projectId,
  order,
  canManage,
}: {
  projectId: string;
  order: PurchaseOrderEditorData;
  canManage: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function refresh() {
    router.refresh();
  }

  function handleStatusChange(status: PurchaseOrderStatus) {
    startTransition(async () => {
      try {
        await updatePurchaseOrderAction(projectId, order.id, { status });
        toast.success(`Marked ${status.toLowerCase()}`);
        refresh();
      } catch {
        toast.error("Couldn't update status");
      }
    });
  }

  function handleCancel() {
    handleStatusChange("CANCELLED");
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deletePurchaseOrderAction(projectId, order.id);
      } catch (err) {
        if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
          toast.error("Couldn't delete purchase order");
        }
      }
    });
  }

  async function handleAddLineItem(values: POLineItemInput) {
    await addPOLineItemAction(projectId, order.id, values);
    refresh();
  }

  async function handleUpdateLineItem(lineItemId: string, values: POLineItemInput) {
    await updatePOLineItemAction(projectId, order.id, lineItemId, values);
    refresh();
  }

  async function handleDeleteLineItem(lineItemId: string) {
    try {
      await deletePOLineItemAction(projectId, order.id, lineItemId);
      toast.success("Line item removed");
      refresh();
    } catch {
      toast.error("Couldn't remove line item");
    }
  }

  const nextStatus = NEXT_STATUS[order.status];
  const isTerminal = order.status === "DELIVERED" || order.status === "CANCELLED";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-h2 font-bold text-ink">{order.title}</h1>
            <PurchaseOrderStatusBadge status={order.status} />
          </div>
          <p className="text-small text-ink-muted">Created by {order.createdBy.name}</p>
        </div>
        {canManage && (
          <div className="flex items-center gap-2">
            {nextStatus && (
              <Button onClick={() => handleStatusChange(nextStatus)} disabled={isPending}>
                {NEXT_STATUS_LABEL[nextStatus]}
              </Button>
            )}
            {!isTerminal && (
              <Button variant="secondary" onClick={handleCancel} disabled={isPending}>
                Cancel Order
              </Button>
            )}
            <Button variant="danger" onClick={handleDelete} disabled={isPending}>
              <Trash2 />
            </Button>
          </div>
        )}
      </div>

      <Card className="flex flex-wrap gap-6 p-5">
        <div>
          <p className="text-caption uppercase tracking-wide text-ink-muted">Vendor</p>
          <p className="text-body text-ink">{order.vendor.name}</p>
        </div>
        {order.vendor.contactName && (
          <div>
            <p className="text-caption uppercase tracking-wide text-ink-muted">Contact</p>
            <p className="text-body text-ink">{order.vendor.contactName}</p>
          </div>
        )}
        {order.vendor.email && (
          <div>
            <p className="text-caption uppercase tracking-wide text-ink-muted">Email</p>
            <p className="text-body text-ink">{order.vendor.email}</p>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-small text-ink-muted">
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium">Qty</th>
              <th className="px-5 py-3 font-medium">Unit Price</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              {canManage && <th className="w-20 px-5 py-3" />}
            </tr>
          </thead>
          <tbody>
            {order.lineItems.map((item) => (
              <tr key={item.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3 text-body text-ink">{item.description}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{item.quantity}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{formatCurrency(item.unitPrice)}</td>
                <td className="px-5 py-3 text-small font-medium text-ink">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </td>
                {canManage && (
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <POLineItemDialog
                        title="Edit line item"
                        initialValues={{
                          description: item.description,
                          quantity: item.quantity.toString(),
                          unitPrice: item.unitPrice.toString(),
                        }}
                        trigger={
                          <button className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink">
                            <Pencil className="size-3.5" />
                          </button>
                        }
                        onSubmit={(values) => handleUpdateLineItem(item.id, values)}
                      />
                      <button
                        onClick={() => handleDeleteLineItem(item.id)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {order.lineItems.length === 0 && (
              <tr>
                <td colSpan={canManage ? 5 : 4} className="px-5 py-8 text-center text-small text-ink-muted">
                  No line items yet.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td colSpan={2} />
              <td className="px-5 py-3 text-small font-semibold text-ink">Total</td>
              <td className="px-5 py-3 text-h4 font-bold text-ink">{formatCurrency(order.total)}</td>
              {canManage && <td />}
            </tr>
          </tfoot>
        </table>
        {canManage && (
          <div className="border-t border-border p-4">
            <POLineItemDialog
              title="Add line item"
              trigger={
                <Button variant="secondary" size="sm">
                  <Plus />
                  Add Line Item
                </Button>
              }
              onSubmit={handleAddLineItem}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
