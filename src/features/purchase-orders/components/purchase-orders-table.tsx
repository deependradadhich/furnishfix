import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { PurchaseOrderStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatRelativeTime } from "@/lib/format";
import type { PurchaseOrderStatus } from "@/generated/prisma/enums";

interface PORow {
  id: string;
  title: string;
  status: PurchaseOrderStatus;
  total: number;
  lineItemCount: number;
  updatedAt: Date;
  vendor: { name: string };
  createdBy: { name: string; image: string | null };
}

export function PurchaseOrdersTable({ projectId, orders }: { projectId: string; orders: PORow[] }) {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Title</th>
            <th className="px-5 py-3 font-medium">Vendor</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Line Items</th>
            <th className="px-5 py-3 font-medium">Total</th>
            <th className="px-5 py-3 font-medium">Created By</th>
            <th className="px-5 py-3 font-medium">Updated</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-border last:border-0 hover:bg-background/60">
              <td className="px-5 py-3">
                <Link
                  href={`/projects/${projectId}/purchase-orders/${o.id}`}
                  className="font-medium text-ink hover:text-primary"
                >
                  {o.title}
                </Link>
              </td>
              <td className="px-5 py-3 text-small text-ink-secondary">{o.vendor.name}</td>
              <td className="px-5 py-3">
                <PurchaseOrderStatusBadge status={o.status} />
              </td>
              <td className="px-5 py-3 text-small text-ink-secondary">{o.lineItemCount}</td>
              <td className="px-5 py-3 text-small font-medium text-ink">{formatCurrency(o.total)}</td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <Avatar name={o.createdBy.name} image={o.createdBy.image} size="xs" />
                  <span className="text-small text-ink-secondary">{o.createdBy.name}</span>
                </div>
              </td>
              <td className="px-5 py-3 text-small text-ink-muted">{formatRelativeTime(o.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
