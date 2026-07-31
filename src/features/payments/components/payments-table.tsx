"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, PaymentStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { markPaymentPaidAction, deletePaymentAction } from "@/features/payments/actions/manage-payment";
import { toast } from "@/stores/toast-store";
import type { PaymentDirection, PaymentStatus } from "@/generated/prisma/enums";

interface PaymentRow {
  id: string;
  direction: PaymentDirection;
  amount: number;
  status: PaymentStatus;
  dueDate: Date | null;
  method: string | null;
  quotation: { id: string; title: string } | null;
  purchaseOrder: { id: string; title: string; vendor: { name: string } } | null;
  createdBy: { name: string; image: string | null };
}

export function PaymentsTable({
  projectId,
  payments,
  canManage,
}: {
  projectId: string;
  payments: PaymentRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleMarkPaid(paymentId: string) {
    startTransition(async () => {
      try {
        await markPaymentPaidAction(projectId, paymentId);
        toast.success("Marked as paid");
        router.refresh();
      } catch {
        toast.error("Couldn't update payment");
      }
    });
  }

  function handleDelete(paymentId: string) {
    startTransition(async () => {
      try {
        await deletePaymentAction(projectId, paymentId);
        toast.success("Payment removed");
        router.refresh();
      } catch {
        toast.error("Couldn't remove payment");
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Direction</th>
            <th className="px-5 py-3 font-medium">Linked To</th>
            <th className="px-5 py-3 font-medium">Amount</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Due Date</th>
            <th className="px-5 py-3 font-medium">Recorded By</th>
            {canManage && <th className="w-24 px-5 py-3" />}
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-b border-border last:border-0 hover:bg-background/60">
              <td className="px-5 py-3">
                <Badge variant={p.direction === "CLIENT" ? "info" : "primary"}>
                  {p.direction === "CLIENT" ? "Client" : "Vendor"}
                </Badge>
              </td>
              <td className="px-5 py-3 text-small text-ink-secondary">
                {p.quotation?.title ?? p.purchaseOrder?.title ?? "—"}
              </td>
              <td className="px-5 py-3 text-small font-medium text-ink">{formatCurrency(p.amount)}</td>
              <td className="px-5 py-3">
                <PaymentStatusBadge status={p.status} />
              </td>
              <td className="px-5 py-3 text-small text-ink-muted">
                {p.dueDate ? formatDate(p.dueDate) : "—"}
              </td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <Avatar name={p.createdBy.name} image={p.createdBy.image} size="xs" />
                  <span className="text-small text-ink-secondary">{p.createdBy.name}</span>
                </div>
              </td>
              {canManage && (
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-1">
                    {p.status !== "PAID" && (
                      <button
                        onClick={() => handleMarkPaid(p.id)}
                        disabled={isPending}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-success-soft hover:text-success"
                        title="Mark as paid"
                      >
                        <Check className="size-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(p.id)}
                      disabled={isPending}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                      title="Delete"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
