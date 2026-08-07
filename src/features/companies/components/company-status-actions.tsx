"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { updateOrganizationStatusAction } from "@/features/companies/actions/manage-company";
import { nextStatusActions } from "@/features/companies/lib/status-transitions";
import { toast } from "@/stores/toast-store";
import type { OrganizationStatus } from "@/generated/prisma/enums";

export function CompanyStatusActions({
  organizationId,
  status,
}: {
  organizationId: string;
  status: OrganizationStatus;
}) {
  const [isPending, startTransition] = useTransition();
  const [pendingStatus, setPendingStatus] = useState<OrganizationStatus | null>(null);

  function handleChange(next: OrganizationStatus) {
    setPendingStatus(next);
    startTransition(async () => {
      try {
        await updateOrganizationStatusAction(organizationId, next);
        toast.success("Company status updated");
      } catch {
        toast.error("Couldn't update company status");
      } finally {
        setPendingStatus(null);
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {nextStatusActions(status).map((action) => (
        <Button
          key={action.status}
          variant={action.status === "SUSPENDED" || action.status === "ARCHIVED" ? "danger" : "primary"}
          size="sm"
          loading={isPending && pendingStatus === action.status}
          disabled={isPending && pendingStatus !== action.status}
          onClick={() => handleChange(action.status)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
