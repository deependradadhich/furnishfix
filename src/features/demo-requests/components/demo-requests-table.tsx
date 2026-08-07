"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal } from "lucide-react";
import { DemoRequestStatusBadge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { approveDemoRequestAction, rejectDemoRequestAction } from "@/features/demo-requests/actions/manage-demo-request";
import { DemoRequestDetailDrawer } from "@/features/demo-requests/components/demo-request-detail-drawer";
import { CreateCompanyDialog } from "@/features/companies/components/create-company-dialog";
import { formatDate } from "@/lib/format";
import { toast } from "@/stores/toast-store";
import type { DemoRequestStatus } from "@/generated/prisma/enums";

export interface DemoRequestRow {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  companySize: number | null;
  activeProjectsApprox: number | null;
  preferredDate: Date | null;
  preferredTime: string | null;
  notes: string | null;
  status: DemoRequestStatus;
  createdAt: Date;
}

export function DemoRequestsTable({ requests }: { requests: DemoRequestRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<DemoRequestRow | null>(null);
  const [converting, setConverting] = useState<DemoRequestRow | null>(null);

  function handleApprove(id: string) {
    setPendingId(id);
    startTransition(async () => {
      try {
        await approveDemoRequestAction(id);
        toast.success("Demo request approved");
      } catch {
        toast.error("Couldn't approve demo request");
      } finally {
        setPendingId(null);
      }
    });
  }

  function handleReject(id: string) {
    setPendingId(id);
    startTransition(async () => {
      try {
        await rejectDemoRequestAction(id);
        toast.success("Demo request rejected");
      } catch {
        toast.error("Couldn't reject demo request");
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
            <th className="px-5 py-3 font-medium">Contact</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Submitted</th>
            <th className="w-12 px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id} className="border-b border-border last:border-0">
              <td className="px-5 py-3">
                <p className="text-body font-medium text-ink">{request.companyName}</p>
              </td>
              <td className="px-5 py-3">
                <p className="text-body text-ink">{request.contactName}</p>
                <p className="text-small text-ink-muted">{request.email}</p>
              </td>
              <td className="px-5 py-3">
                <DemoRequestStatusBadge status={request.status} />
              </td>
              <td className="px-5 py-3 text-small text-ink-muted">{formatDate(request.createdAt)}</td>
              <td className="px-5 py-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    disabled={isPending && pendingId === request.id}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink disabled:opacity-40"
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setViewing(request)}>View details</DropdownMenuItem>
                    {(request.status === "PENDING" || request.status === "APPROVED") && (
                      <DropdownMenuItem onSelect={() => setConverting(request)}>Convert to Customer</DropdownMenuItem>
                    )}
                    {request.status === "PENDING" && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => handleApprove(request.id)}>Approve</DropdownMenuItem>
                        <DropdownMenuItem variant="danger" onSelect={() => handleReject(request.id)}>
                          Reject
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <DemoRequestDetailDrawer request={viewing} onOpenChange={(open) => !open && setViewing(null)} />
      <CreateCompanyDialog
        // Remounts per target request so its form state initializes fresh
        // from `prefill` each time — the dialog would otherwise keep the
        // first request's prefilled values on every subsequent open.
        key={converting?.id ?? "convert"}
        open={!!converting}
        onOpenChange={(open) => !open && setConverting(null)}
        prefill={
          converting
            ? { name: converting.companyName, email: converting.email, demoRequestId: converting.id }
            : undefined
        }
      />
    </div>
  );
}
