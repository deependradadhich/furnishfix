"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { OrganizationStatusBadge, SubscriptionStatusBadge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { updateOrganizationStatusAction } from "@/features/companies/actions/manage-company";
import { nextStatusActions } from "@/features/companies/lib/status-transitions";
import { formatDate } from "@/lib/format";
import { toast } from "@/stores/toast-store";
import type { OrganizationStatus, SubscriptionPlan, SubscriptionStatus } from "@/generated/prisma/enums";

export interface CompanyRow {
  id: string;
  name: string;
  code: string | null;
  status: OrganizationStatus;
  createdAt: Date;
  subscription: { plan: SubscriptionPlan; status: SubscriptionStatus } | null;
}

const PLAN_LABEL: Record<SubscriptionPlan, string> = {
  STARTER: "Starter",
  STUDIO: "Studio",
  AGENCY: "Agency",
};

export function CompaniesTable({ companies }: { companies: CompanyRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function handleStatusChange(organizationId: string, status: OrganizationStatus) {
    setPendingId(organizationId);
    startTransition(async () => {
      try {
        await updateOrganizationStatusAction(organizationId, status);
        toast.success("Company status updated");
      } catch {
        toast.error("Couldn't update company status");
      } finally {
        setPendingId(null);
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Company</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Plan</th>
            <th className="px-5 py-3 font-medium">Subscription</th>
            <th className="px-5 py-3 font-medium">Created</th>
            <th className="w-12 px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.id} className="border-b border-border last:border-0">
              <td className="px-5 py-3">
                <Link href={`/super-admin/companies/${company.id}`} className="hover:underline">
                  <p className="text-body font-medium text-ink">{company.name}</p>
                  {company.code && <p className="text-small text-ink-muted">{company.code}</p>}
                </Link>
              </td>
              <td className="px-5 py-3">
                <OrganizationStatusBadge status={company.status} />
              </td>
              <td className="px-5 py-3 text-body text-ink-secondary">
                {company.subscription ? PLAN_LABEL[company.subscription.plan] : "—"}
              </td>
              <td className="px-5 py-3">
                {company.subscription ? (
                  <SubscriptionStatusBadge status={company.subscription.status} />
                ) : (
                  <span className="text-body text-ink-muted">—</span>
                )}
              </td>
              <td className="px-5 py-3 text-small text-ink-muted">{formatDate(company.createdAt)}</td>
              <td className="px-5 py-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    disabled={isPending && pendingId === company.id}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink disabled:opacity-40"
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/super-admin/companies/${company.id}`}>View</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {nextStatusActions(company.status).map((action) => (
                      <DropdownMenuItem
                        key={action.status}
                        variant={action.status === "SUSPENDED" || action.status === "ARCHIVED" ? "danger" : "default"}
                        onSelect={() => handleStatusChange(company.id, action.status)}
                      >
                        {action.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
