import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { BoqStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatRelativeTime } from "@/lib/format";
import type { BoqStatus } from "@/generated/prisma/enums";

interface BoqRow {
  id: string;
  title: string;
  status: BoqStatus;
  total: number;
  lineItemCount: number;
  updatedAt: Date;
  createdBy: { name: string; image: string | null };
}

export function BoqTable({ projectId, boqs }: { projectId: string; boqs: BoqRow[] }) {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Title</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Line Items</th>
            <th className="px-5 py-3 font-medium">Total</th>
            <th className="px-5 py-3 font-medium">Created By</th>
            <th className="px-5 py-3 font-medium">Updated</th>
          </tr>
        </thead>
        <tbody>
          {boqs.map((b) => (
            <tr key={b.id} className="border-b border-border last:border-0 hover:bg-background/60">
              <td className="px-5 py-3">
                <Link href={`/projects/${projectId}/boq/${b.id}`} className="font-medium text-ink hover:text-primary">
                  {b.title}
                </Link>
              </td>
              <td className="px-5 py-3">
                <BoqStatusBadge status={b.status} />
              </td>
              <td className="px-5 py-3 text-small text-ink-secondary">{b.lineItemCount}</td>
              <td className="px-5 py-3 text-small font-medium text-ink">{formatCurrency(b.total)}</td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <Avatar name={b.createdBy.name} image={b.createdBy.image} size="xs" />
                  <span className="text-small text-ink-secondary">{b.createdBy.name}</span>
                </div>
              </td>
              <td className="px-5 py-3 text-small text-ink-muted">{formatRelativeTime(b.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
