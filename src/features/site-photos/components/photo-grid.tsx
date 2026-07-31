"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import { deleteFileAction } from "@/features/files/actions/delete-file";
import { toast } from "@/stores/toast-store";

export interface PhotoData {
  id: string;
  filename: string;
  url: string;
  createdAt: Date;
  uploadedBy: { name: string };
  room: { id: string; name: string } | null;
}

export function PhotoGrid({ photos, canDelete }: { photos: PhotoData[]; canDelete: boolean }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(photoId: string) {
    startTransition(async () => {
      try {
        await deleteFileAction(photoId);
        toast.success("Photo removed");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Couldn't remove photo");
      }
    });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo) => (
        <a
          key={photo.id}
          href={photo.url}
          target="_blank"
          rel="noreferrer"
          className="group relative aspect-square overflow-hidden rounded-card border border-border bg-background"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt={photo.filename} className="size-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-t from-black/70 to-transparent p-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
            {photo.room && <span className="text-caption font-medium">{photo.room.name}</span>}
            <span className="text-caption text-white/80">
              {photo.uploadedBy.name} · {formatRelativeTime(photo.createdAt)}
            </span>
          </div>
          {canDelete && (
            <button
              onClick={(e) => {
                e.preventDefault();
                handleDelete(photo.id);
              }}
              disabled={isPending}
              className="absolute right-1.5 top-1.5 rounded-lg bg-black/50 p-1.5 text-white opacity-0 transition-opacity hover:bg-danger group-hover:opacity-100"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </a>
      ))}
    </div>
  );
}
