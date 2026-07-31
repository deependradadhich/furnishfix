"use client";

import { Pencil, Trash2, Building2, Mail, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export interface VendorData {
  id: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  category: string | null;
  notes: string | null;
}

export function VendorCard({
  vendor,
  canEdit,
  onEdit,
  onDelete,
}: {
  vendor: VendorData;
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Building2 className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-body font-medium text-ink">{vendor.name}</p>
            {vendor.category && <p className="text-small text-ink-muted">{vendor.category}</p>}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        {vendor.contactName && <p className="text-small text-ink-secondary">{vendor.contactName}</p>}
        {vendor.email && (
          <p className="flex items-center gap-1.5 text-small text-ink-muted">
            <Mail className="size-3.5" />
            {vendor.email}
          </p>
        )}
        {vendor.phone && (
          <p className="flex items-center gap-1.5 text-small text-ink-muted">
            <Phone className="size-3.5" />
            {vendor.phone}
          </p>
        )}
      </div>

      {canEdit && (
        <div className="flex items-center gap-2 border-t border-border pt-3">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Pencil className="size-3.5" />
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={onDelete} className="text-danger hover:bg-danger-soft">
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        </div>
      )}
    </Card>
  );
}
