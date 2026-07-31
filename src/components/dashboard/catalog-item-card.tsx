"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Image as ImageIcon, Camera } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/stores/toast-store";
import { cn } from "@/lib/utils";

export interface CatalogItemData {
  id: string;
  name: string;
  category: string | null;
  unitCost: number | null;
  unit: string | null;
  vendorName: string | null;
  notes: string | null;
  attachments: { url: string }[];
}

export function CatalogItemCard({
  item,
  kind,
  canEdit,
  onEdit,
  onDelete,
}: {
  item: CatalogItemData;
  kind: "material" | "furniture";
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const thumbnail = item.attachments[0]?.url;

  async function handlePhotoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append(kind === "material" ? "materialId" : "furnitureId", item.id);

    try {
      const res = await fetch("/api/files/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      toast.error("Couldn't upload photo");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="group relative flex h-32 items-center justify-center bg-background">
        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbnail} alt={item.name} className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-8 text-ink-muted" />
        )}
        {canEdit && (
          <>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className={cn(
                "absolute inset-0 flex items-center justify-center bg-ink/0 text-transparent transition-colors",
                "hover:bg-ink/40 hover:text-white disabled:pointer-events-none",
              )}
            >
              <Camera className="size-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoSelected}
            />
          </>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-body font-medium text-ink">{item.name}</p>
          {item.unitCost !== null && (
            <span className="shrink-0 text-small font-medium text-ink">
              {formatCurrency(item.unitCost)}
              {item.unit && <span className="text-ink-muted">/{item.unit}</span>}
            </span>
          )}
        </div>
        {item.category && <p className="text-small text-ink-muted">{item.category}</p>}
        {item.vendorName && <p className="text-caption text-ink-muted">{item.vendorName}</p>}
      </div>
      {canEdit && (
        <div className="flex items-center gap-2 border-t border-border px-4 py-2.5">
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
