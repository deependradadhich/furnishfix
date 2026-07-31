import Link from "next/link";
import { Printer } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getFinancialSummary, getProgressSummary } from "@/server/report/service";
import { Button } from "@/components/ui/button";
import { FinancialSummary } from "@/features/reports/components/financial-summary";
import { ProgressSummary } from "@/features/reports/components/progress-summary";

export default async function ProjectReportsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("report.view", projectId);

  const [financial, progress, canExport] = await Promise.all([
    getFinancialSummary(membership.organizationId, projectId),
    getProgressSummary(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "report.export"),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-end">
        {canExport && (
          <Button variant="secondary" size="sm" asChild>
            <Link href={`/projects/${projectId}/reports/print`} target="_blank">
              <Printer />
              Export PDF
            </Link>
          </Button>
        )}
      </div>

      <div>
        <p className="mb-3 text-h4 font-semibold text-ink">Financial Summary</p>
        <FinancialSummary data={financial} />
      </div>

      <div>
        <p className="mb-3 text-h4 font-semibold text-ink">Progress Summary</p>
        <ProgressSummary data={progress} />
      </div>
    </div>
  );
}
