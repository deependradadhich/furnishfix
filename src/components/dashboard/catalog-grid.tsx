"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { CatalogItemCard, type CatalogItemData } from "@/components/dashboard/catalog-item-card";
import { CatalogItemFormDialog } from "@/components/dashboard/catalog-item-form-dialog";
import { toast } from "@/stores/toast-store";

export interface CatalogItemFormValues {
  name: string;
  category: string | undefined;
  unitCost: number | undefined;
  unit: string | undefined;
  vendorName: string | undefined;
  notes: string | undefined;
}

export function CatalogGrid({
  items,
  kind,
  canEdit,
  itemLabel,
  onCreate,
  onUpdate,
  onDelete,
}: {
  items: CatalogItemData[];
  kind: "material" | "furniture";
  canEdit: boolean;
  itemLabel: string;
  onCreate: (values: CatalogItemFormValues) => Promise<void>;
  onUpdate: (id: string, values: CatalogItemFormValues) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItemData | null>(null);

  function openCreate() {
    setEditingItem(null);
    setDialogOpen(true);
  }

  function openEdit(item: CatalogItemData) {
    setEditingItem(item);
    setDialogOpen(true);
  }

  async function handleSubmit(values: CatalogItemFormValues) {
    if (editingItem) {
      await onUpdate(editingItem.id, values);
      toast.success(`${itemLabel} updated`);
    } else {
      await onCreate(values);
      toast.success(`${itemLabel} added`);
    }
    router.refresh();
  }

  async function handleDelete(id: string) {
    try {
      await onDelete(id);
      toast.success(`${itemLabel} deleted`);
      router.refresh();
    } catch {
      toast.error(`Couldn't delete ${itemLabel.toLowerCase()}`);
    }
  }

  const addButton = canEdit && (
    <Button size="sm" onClick={openCreate}>
      <Plus />
      Add {itemLabel}
    </Button>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">{addButton}</div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Package className="size-6" />}
          title={`No ${itemLabel.toLowerCase()}s yet`}
          description={`Build a reusable ${itemLabel.toLowerCase()} catalog your team can pull into any project's moodboards.`}
          action={addButton || undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <CatalogItemCard
              key={item.id}
              item={item}
              kind={kind}
              canEdit={canEdit}
              onEdit={() => openEdit(item)}
              onDelete={() => handleDelete(item.id)}
            />
          ))}
        </div>
      )}

      {canEdit && (
        <CatalogItemFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title={editingItem ? `Edit ${itemLabel}` : `Add ${itemLabel}`}
          description={
            editingItem
              ? `Update this ${itemLabel.toLowerCase()}'s details.`
              : `Add a new ${itemLabel.toLowerCase()} to the shared catalog.`
          }
          initialValues={
            editingItem
              ? {
                  name: editingItem.name,
                  category: editingItem.category ?? "",
                  unitCost: editingItem.unitCost?.toString() ?? "",
                  unit: editingItem.unit ?? "",
                  vendorName: editingItem.vendorName ?? "",
                  notes: editingItem.notes ?? "",
                }
              : undefined
          }
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
