import { notFound } from "next/navigation";
import { requireAuth } from "@/server/auth/session";
import { hasProjectPermissionAnyPath } from "@/server/auth/portal-session";
import { getQuotationOrgAndProject, getQuotationById } from "@/server/quotation/service";
import { QuotationStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { PrintButton } from "@/features/quotations/components/print-button";

export default async function QuotationPrintPage({
  params,
}: {
  params: Promise<{ quotationId: string }>;
}) {
  const { quotationId } = await params;
  const session = await requireAuth();

  const stub = await getQuotationOrgAndProject(quotationId);
  if (!stub) notFound();

  const canView = await hasProjectPermissionAnyPath(session.user.id, stub.projectId, "quotation.view");
  if (!canView) notFound();

  const quotation = await getQuotationById(stub.organizationId, quotationId);
  if (!quotation) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 text-ink">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <span className="text-h4 font-semibold text-ink">FurnishFix</span>
        <PrintButton />
      </div>

      <div className="flex items-start justify-between border-b border-border pb-6">
        <div>
          <h1 className="text-h1 font-bold text-ink">{quotation.title}</h1>
          <p className="mt-1 text-body text-ink-muted">{quotation.project.name}</p>
        </div>
        <QuotationStatusBadge status={quotation.status} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-6">
        <div>
          <p className="text-caption uppercase tracking-wide text-ink-muted">Bill To</p>
          <p className="mt-1 text-body font-medium text-ink">{quotation.project.clientName}</p>
          {quotation.project.clientEmail && (
            <p className="text-small text-ink-muted">{quotation.project.clientEmail}</p>
          )}
          {quotation.project.location && (
            <p className="text-small text-ink-muted">{quotation.project.location}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-caption uppercase tracking-wide text-ink-muted">Date</p>
          <p className="mt-1 text-body text-ink">{formatDate(quotation.createdAt)}</p>
          {quotation.validUntil && (
            <>
              <p className="mt-2 text-caption uppercase tracking-wide text-ink-muted">Valid Until</p>
              <p className="text-body text-ink">{formatDate(quotation.validUntil)}</p>
            </>
          )}
        </div>
      </div>

      <table className="mt-8 w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="py-2 font-medium">Description</th>
            <th className="py-2 font-medium">Category</th>
            <th className="py-2 text-right font-medium">Qty</th>
            <th className="py-2 text-right font-medium">Unit Price</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {quotation.lineItems.map((item) => (
            <tr key={item.id} className="border-b border-border/60">
              <td className="py-2.5 text-body text-ink">{item.description}</td>
              <td className="py-2.5 text-small text-ink-muted">{item.category ?? "—"}</td>
              <td className="py-2.5 text-right text-small text-ink-secondary">{item.quantity}</td>
              <td className="py-2.5 text-right text-small text-ink-secondary">
                {formatCurrency(item.unitPrice)}
              </td>
              <td className="py-2.5 text-right text-small font-medium text-ink">
                {formatCurrency(item.quantity * item.unitPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex justify-end">
        <div className="w-56">
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="text-h4 font-semibold text-ink">Total</span>
            <span className="text-h3 font-bold text-ink">{formatCurrency(quotation.total)}</span>
          </div>
        </div>
      </div>

      {quotation.notes && (
        <div className="mt-8 border-t border-border pt-4">
          <p className="text-small font-medium text-ink-secondary">Notes</p>
          <p className="mt-1 whitespace-pre-wrap text-small text-ink-muted">{quotation.notes}</p>
        </div>
      )}
    </div>
  );
}
