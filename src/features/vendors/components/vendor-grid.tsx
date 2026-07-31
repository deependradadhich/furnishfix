"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { VendorCard, type VendorData } from "@/features/vendors/components/vendor-card";
import { VendorFormDialog } from "@/features/vendors/components/vendor-form-dialog";
import type { VendorInput } from "@/features/vendors/validations/vendor";
import { toast } from "@/stores/toast-store";

export function VendorGrid({
  vendors,
  canEdit,
  onCreate,
  onUpdate,
  onDelete,
}: {
  vendors: VendorData[];
  canEdit: boolean;
  onCreate: (values: VendorInput) => Promise<void>;
  onUpdate: (id: string, values: VendorInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorData | null>(null);

  function openCreate() {
    setEditingVendor(null);
    setDialogOpen(true);
  }

  function openEdit(vendor: VendorData) {
    setEditingVendor(vendor);
    setDialogOpen(true);
  }

  async function handleSubmit(values: VendorInput) {
    if (editingVendor) {
      await onUpdate(editingVendor.id, values);
      toast.success("Vendor updated");
    } else {
      await onCreate(values);
      toast.success("Vendor added");
    }
    router.refresh();
  }

  async function handleDelete(id: string) {
    try {
      await onDelete(id);
      toast.success("Vendor deleted");
      router.refresh();
    } catch {
      toast.error("Couldn't delete vendor");
    }
  }

  const addButton = canEdit && (
    <Button size="sm" onClick={openCreate}>
      <Plus />
      Add Vendor
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">{addButton}</div>

      {vendors.length === 0 ? (
        <EmptyState
          icon={<Building2 className="size-6" />}
          title="No vendors yet"
          description="Build a directory of vendors your team works with to create purchase orders against."
          action={addButton || undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              canEdit={canEdit}
              onEdit={() => openEdit(vendor)}
              onDelete={() => handleDelete(vendor.id)}
            />
          ))}
        </div>
      )}

      {canEdit && (
        <VendorFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={editingVendor ? "Edit vendor" : "Add vendor"}
          initialValues={
            editingVendor
              ? {
                  name: editingVendor.name,
                  contactName: editingVendor.contactName ?? "",
                  email: editingVendor.email ?? "",
                  phone: editingVendor.phone ?? "",
                  category: editingVendor.category ?? "",
                  notes: editingVendor.notes ?? "",
                }
              : undefined
          }
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
