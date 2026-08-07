import type { Metadata } from "next";
import { getOrganizationsForPlatform } from "@/server/platform/service";
import { CompaniesTable } from "@/features/companies/components/companies-table";
import { CreateCompanyButton } from "@/features/companies/components/create-company-button";
import { EmptyState } from "@/components/common/empty-state";
import { Building2 } from "lucide-react";

export const metadata: Metadata = { title: "Companies — FurnishFix Platform" };

export default async function CompaniesPage() {
  const companies = await getOrganizationsForPlatform();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-ink">Companies</h1>
          <p className="text-body text-ink-muted">Provision and manage interior design firms on FurnishFix.</p>
        </div>
        <CreateCompanyButton />
      </div>

      {companies.length === 0 ? (
        <EmptyState
          icon={<Building2 className="size-6" />}
          title="No companies yet"
          description="Create your first company to invite its admin and get them started."
          action={<CreateCompanyButton />}
        />
      ) : (
        <CompaniesTable companies={companies} />
      )}
    </div>
  );
}
