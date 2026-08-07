import type { Metadata } from "next";
import { getOrganizationForPlatform } from "@/server/platform/service";
import { Card } from "@/components/ui/card";
import { OrganizationStatusBadge, SubscriptionStatusBadge } from "@/components/ui/badge";
import { CompanyStatusActions } from "@/features/companies/components/company-status-actions";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Company — FurnishFix Platform" };

const PLAN_LABEL = { STARTER: "Starter", STUDIO: "Studio", AGENCY: "Agency" } as const;

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-caption font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="text-body text-ink">{value || "—"}</p>
    </div>
  );
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const company = await getOrganizationForPlatform(organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-h1 font-bold text-ink">{company.name}</h1>
            <OrganizationStatusBadge status={company.status} />
          </div>
          {company.code && <p className="mt-1 text-body text-ink-muted">Company Code: {company.code}</p>}
        </div>
        <CompanyStatusActions organizationId={company.id} status={company.status} />
      </div>

      <Card className="flex flex-col gap-6 p-6">
        <div>
          <h2 className="text-h4 font-semibold text-ink">Company Details</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Slug" value={company.slug} />
            <Field label="Support Email" value={company.supportEmail} />
            <Field label="Support Phone" value={company.supportPhone} />
            <Field label="Website" value={company.website} />
            <Field label="Created" value={formatDate(company.createdAt)} />
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="text-h4 font-semibold text-ink">Subscription</h2>
          {company.subscription ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Plan" value={PLAN_LABEL[company.subscription.plan]} />
              <Field label="Status" value={<SubscriptionStatusBadge status={company.subscription.status} />} />
              <Field
                label="Trial Period"
                value={
                  company.subscription.trialStart && company.subscription.trialEnd
                    ? `${formatDate(company.subscription.trialStart)} – ${formatDate(company.subscription.trialEnd)}`
                    : null
                }
              />
            </div>
          ) : (
            <p className="mt-4 text-body text-ink-muted">No subscription on record.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
