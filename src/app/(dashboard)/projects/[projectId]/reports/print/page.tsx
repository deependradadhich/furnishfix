import { notFound } from "next/navigation";
import { requireOrgMember } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getProjectById } from "@/server/project/service";
import { getFinancialSummary, getProgressSummary } from "@/server/report/service";
import { formatCurrency, formatDate } from "@/lib/format";
import { PrintButton } from "@/features/reports/components/print-button";

export default async function ReportsPrintPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireOrgMember();

  const canExport = await hasProjectPermission(
    session.user.id,
    membership.organizationId,
    projectId,
    "report.export",
  );
  if (!canExport) notFound();

  const project = await getProjectById(membership.organizationId, projectId);
  if (!project) notFound();

  const [financial, progress] = await Promise.all([
    getFinancialSummary(membership.organizationId, projectId),
    getProgressSummary(membership.organizationId, projectId),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 text-ink">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <span className="text-h4 font-semibold text-ink">FurnishFix</span>
        <PrintButton />
      </div>

      <div className="border-b border-border pb-6">
        <h1 className="text-h1 font-bold text-ink">{project.name} — Project Report</h1>
        <p className="mt-1 text-body text-ink-muted">Generated {formatDate(new Date())}</p>
      </div>

      <div className="mt-6">
        <h2 className="text-h4 font-semibold text-ink">Financial Summary</h2>
        <table className="mt-3 w-full text-left">
          <tbody>
            <tr className="border-b border-border/60">
              <td className="py-2 text-small text-ink-muted">Approved Quotation Value</td>
              <td className="py-2 text-right text-small font-medium text-ink">
                {formatCurrency(financial.approvedQuotationTotal)}
              </td>
            </tr>
            <tr className="border-b border-border/60">
              <td className="py-2 text-small text-ink-muted">Client Payments Received</td>
              <td className="py-2 text-right text-small font-medium text-ink">
                {formatCurrency(financial.clientReceived)}
              </td>
            </tr>
            <tr className="border-b border-border/60">
              <td className="py-2 text-small text-ink-muted">Client Outstanding</td>
              <td className="py-2 text-right text-small font-medium text-ink">
                {formatCurrency(financial.clientOutstanding)}
              </td>
            </tr>
            <tr className="border-b border-border/60">
              <td className="py-2 text-small text-ink-muted">Vendor Payments Paid</td>
              <td className="py-2 text-right text-small font-medium text-ink">
                {formatCurrency(financial.vendorPaid)}
              </td>
            </tr>
            <tr>
              <td className="py-2 text-small text-ink-muted">Vendor Outstanding</td>
              <td className="py-2 text-right text-small font-medium text-ink">
                {formatCurrency(financial.vendorOutstanding)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-8">
        <h2 className="text-h4 font-semibold text-ink">Progress Summary</h2>
        <p className="mt-2 text-small text-ink-muted">
          {progress.roomCount} rooms · {progress.taskCount} tasks
        </p>
        <table className="mt-3 w-full text-left">
          <tbody>
            {Object.entries(progress.roomsByStage).map(([stage, count]) => (
              <tr key={stage} className="border-b border-border/60">
                <td className="py-2 text-small text-ink-muted">Rooms — {stage}</td>
                <td className="py-2 text-right text-small font-medium text-ink">{count}</td>
              </tr>
            ))}
            {Object.entries(progress.tasksByStatus).map(([status, count]) => (
              <tr key={status} className="border-b border-border/60">
                <td className="py-2 text-small text-ink-muted">Tasks — {status}</td>
                <td className="py-2 text-right text-small font-medium text-ink">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
