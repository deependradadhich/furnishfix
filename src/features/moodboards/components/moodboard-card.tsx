"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadDropzone } from "@/features/files/components/upload-dropzone";
import { ColorPaletteEditor } from "@/features/moodboards/components/color-palette-editor";
import { CatalogPickerDialog } from "@/features/moodboards/components/catalog-picker-dialog";
import {
  updateMoodboardAction,
  deleteMoodboardAction,
  addMaterialToMoodboardAction,
  removeMaterialFromMoodboardAction,
  addFurnitureToMoodboardAction,
  removeFurnitureFromMoodboardAction,
} from "@/features/moodboards/actions/manage-moodboard";
import { toast } from "@/stores/toast-store";
import { formatCurrency } from "@/lib/format";

export interface MoodboardData {
  id: string;
  name: string;
  colors: string[];
  attachments: { id: string; url: string; filename: string }[];
  materials: { material: { id: string; name: string; unitCost: number | null; unit: string | null } }[];
  furniture: { furniture: { id: string; name: string; unitCost: number | null; unit: string | null } }[];
}

export function MoodboardCard({
  moodboard,
  projectId,
  roomId,
  canEdit,
  materialOptions,
  furnitureOptions,
}: {
  moodboard: MoodboardData;
  projectId: string;
  roomId: string;
  canEdit: boolean;
  materialOptions: { id: string; name: string }[];
  furnitureOptions: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteMoodboardAction(projectId, roomId, moodboard.id);
        toast.success("Moodboard deleted");
        router.refresh();
      } catch {
        toast.error("Couldn't delete moodboard");
      }
    });
  }

  return (
    <Card className="flex flex-col gap-5 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-h4 font-semibold text-ink">{moodboard.name}</h3>
        {canEdit && (
          <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isPending} className="text-danger hover:bg-danger-soft">
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-small font-medium text-ink-secondary">Color Palette</p>
        <ColorPaletteEditor
          colors={moodboard.colors}
          canEdit={canEdit}
          onChange={async (colors) => {
            await updateMoodboardAction(projectId, roomId, moodboard.id, { colors });
            router.refresh();
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-small font-medium text-ink-secondary">Reference Images</p>
        {moodboard.attachments.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {moodboard.attachments.map((a) => (
              <div key={a.id} className="aspect-square overflow-hidden rounded-lg bg-background">
                {a.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.url} alt={a.filename} className="size-full object-cover" />
                ) : (
                  <ImageIcon className="size-full p-6 text-ink-muted" />
                )}
              </div>
            ))}
          </div>
        )}
        {canEdit && <UploadDropzone projectId={projectId} moodboardId={moodboard.id} />}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-small font-medium text-ink-secondary">Materials</p>
            {canEdit && (
              <CatalogPickerDialog
                label="Material"
                options={materialOptions}
                trigger={
                  <button className="flex items-center gap-1 text-caption font-medium text-primary hover:underline">
                    <Plus className="size-3" />
                    Add
                  </button>
                }
                onAdd={async (itemId, note) => {
                  await addMaterialToMoodboardAction(projectId, roomId, moodboard.id, { itemId, note });
                  router.refresh();
                }}
              />
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            {moodboard.materials.length === 0 && (
              <p className="text-small text-ink-muted">No materials selected yet.</p>
            )}
            {moodboard.materials.map(({ material }) => (
              <div
                key={material.id}
                className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-small"
              >
                <span className="text-ink">{material.name}</span>
                <div className="flex items-center gap-2">
                  {material.unitCost !== null && (
                    <span className="text-ink-muted">
                      {formatCurrency(material.unitCost)}
                      {material.unit && `/${material.unit}`}
                    </span>
                  )}
                  {canEdit && (
                    <button
                      onClick={async () => {
                        await removeMaterialFromMoodboardAction(projectId, roomId, moodboard.id, material.id);
                        router.refresh();
                      }}
                      className="text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-small font-medium text-ink-secondary">Furniture</p>
            {canEdit && (
              <CatalogPickerDialog
                label="Furniture"
                options={furnitureOptions}
                trigger={
                  <button className="flex items-center gap-1 text-caption font-medium text-primary hover:underline">
                    <Plus className="size-3" />
                    Add
                  </button>
                }
                onAdd={async (itemId, note) => {
                  await addFurnitureToMoodboardAction(projectId, roomId, moodboard.id, { itemId, note });
                  router.refresh();
                }}
              />
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            {moodboard.furniture.length === 0 && (
              <p className="text-small text-ink-muted">No furniture selected yet.</p>
            )}
            {moodboard.furniture.map(({ furniture }) => (
              <div
                key={furniture.id}
                className="flex items-center justify-between rounded-lg bg-background px-3 py-2 text-small"
              >
                <span className="text-ink">{furniture.name}</span>
                <div className="flex items-center gap-2">
                  {furniture.unitCost !== null && (
                    <span className="text-ink-muted">
                      {formatCurrency(furniture.unitCost)}
                      {furniture.unit && `/${furniture.unit}`}
                    </span>
                  )}
                  {canEdit && (
                    <button
                      onClick={async () => {
                        await removeFurnitureFromMoodboardAction(projectId, roomId, moodboard.id, furniture.id);
                        router.refresh();
                      }}
                      className="text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
