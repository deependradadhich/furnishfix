"use client";

import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody } from "@/components/ui/drawer";
import { DemoRequestStatusBadge } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/format";
import type { DemoRequestRow } from "@/features/demo-requests/components/demo-requests-table";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-caption font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="text-body text-ink">{value || "—"}</p>
    </div>
  );
}

export function DemoRequestDetailDrawer({
  request,
  onOpenChange,
}: {
  request: DemoRequestRow | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer open={!!request} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{request?.companyName}</DrawerTitle>
          <DrawerDescription>Demo request submitted {request && formatDateTime(request.createdAt)}</DrawerDescription>
        </DrawerHeader>
        {request && (
          <DrawerBody className="flex flex-col gap-5">
            <div>
              <DemoRequestStatusBadge status={request.status} />
            </div>
            <Field label="Contact Name" value={request.contactName} />
            <Field label="Email" value={request.email} />
            <Field label="Phone" value={request.phone} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="City" value={request.city} />
              <Field label="State" value={request.state} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Company Size" value={request.companySize} />
              <Field label="Active Projects (approx.)" value={request.activeProjectsApprox} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Preferred Date" value={request.preferredDate ? formatDate(request.preferredDate) : null} />
              <Field label="Preferred Time" value={request.preferredTime} />
            </div>
            <Field label="Notes" value={request.notes} />
          </DrawerBody>
        )}
      </DrawerContent>
    </Drawer>
  );
}
