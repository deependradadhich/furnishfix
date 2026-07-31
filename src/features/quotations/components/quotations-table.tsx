import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { QuotationStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatRelativeTime } from "@/lib/format";
import type { QuotationStatus } from "@/generated/prisma/enums";

interface QuotationRow {
  id: string;
  title: string;
  status: QuotationStatus;
  total: number;
  lineItemCount: number;
  updatedAt: Date;
  createdBy: { name: string; image: string | null };
}

export function QuotationsTable({
  projectId,
  quotations,
  basePath = "/projects",
}: {
  projectId: string;
  quotations: QuotationRow[];
  basePath?: string;
}) {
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
          {quotations.map((q) => (
            <tr key={q.id} className="border-b border-border last:border-0 hover:bg-background/60">
              <td className="px-5 py-3">
                <Link
                  href={`${basePath}/${projectId}/quotations/${q.id}`}
                  className="font-medium text-ink hover:text-primary"
                >
                  {q.title}
                </Link>
              </td>
              <td className="px-5 py-3">
                <QuotationStatusBadge status={q.status} />
              </td>
              <td className="px-5 py-3 text-small text-ink-secondary">{q.lineItemCount}</td>
              <td className="px-5 py-3 text-small font-medium text-ink">{formatCurrency(q.total)}</td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <Avatar name={q.createdBy.name} image={q.createdBy.image} size="xs" />
                  <span className="text-small text-ink-secondary">{q.createdBy.name}</span>
                </div>
              </td>
              <td className="px-5 py-3 text-small text-ink-muted">{formatRelativeTime(q.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
