import { notFound } from "next/navigation";
import { requireOrgMember } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getBoqById } from "@/server/boq/service";
import { BoqStatusBadge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { PrintButton } from "@/features/boq/components/print-button";

export default async function BoqPrintPage({ params }: { params: Promise<{ boqId: string }> }) {
  const { boqId } = await params;
  const { session, membership } = await requireOrgMember();

  const boq = await getBoqById(membership.organizationId, boqId);
  if (!boq) notFound();

  const canView = await hasProjectPermission(
    session.user.id,
    membership.organizationId,
    boq.projectId,
    "boq.view",
  );
  if (!canView) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 text-ink">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <span className="text-h4 font-semibold text-ink">FurnishFix</span>
        <PrintButton />
      </div>

      <div className="flex items-start justify-between border-b border-border pb-6">
        <div>
          <h1 className="text-h1 font-bold text-ink">{boq.title}</h1>
          <p className="mt-1 text-body text-ink-muted">{boq.project.name}</p>
        </div>
        <BoqStatusBadge status={boq.status} />
      </div>

      <table className="mt-8 w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="py-2 font-medium">Description</th>
            <th className="py-2 font-medium">Category</th>
            <th className="py-2 text-right font-medium">Qty</th>
            <th className="py-2 text-right font-medium">Unit</th>
            <th className="py-2 text-right font-medium">Unit Cost</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {boq.lineItems.map((item) => (
            <tr key={item.id} className="border-b border-border/60">
              <td className="py-2.5 text-body text-ink">{item.description}</td>
              <td className="py-2.5 text-small text-ink-muted">{item.category ?? "—"}</td>
              <td className="py-2.5 text-right text-small text-ink-secondary">{item.quantity}</td>
              <td className="py-2.5 text-right text-small text-ink-secondary">{item.unit ?? "—"}</td>
              <td className="py-2.5 text-right text-small text-ink-secondary">
                {formatCurrency(item.unitCost)}
              </td>
              <td className="py-2.5 text-right text-small font-medium text-ink">
                {formatCurrency(item.quantity * item.unitCost)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex justify-end">
        <div className="w-56">
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="text-h4 font-semibold text-ink">Total</span>
            <span className="text-h3 font-bold text-ink">{formatCurrency(boq.total)}</span>
          </div>
        </div>
      </div>

      {boq.notes && (
        <div className="mt-8 border-t border-border pt-4">
          <p className="text-small font-medium text-ink-secondary">Notes</p>
          <p className="mt-1 whitespace-pre-wrap text-small text-ink-muted">{boq.notes}</p>
        </div>
      )}
    </div>
  );
}
