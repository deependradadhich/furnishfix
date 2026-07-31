"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/toast-store";

interface UploadingFile {
  id: string;
  name: string;
  progress: number;
  error?: string;
}

export function UploadDropzone({
  projectId,
  roomId,
  moodboardId,
  kind,
}: {
  projectId?: string;
  roomId?: string;
  moodboardId?: string;
  kind?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadingFile[]>([]);

  const uploadFile = useCallback(
    (file: File) => {
      const id = crypto.randomUUID();
      setUploads((prev) => [...prev, { id, name: file.name, progress: 0 }]);

      const formData = new FormData();
      formData.append("file", file);
      if (projectId) formData.append("projectId", projectId);
      if (roomId) formData.append("roomId", roomId);
      if (moodboardId) formData.append("moodboardId", moodboardId);
      if (kind) formData.append("kind", kind);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/files/upload");
      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        const progress = Math.round((e.loaded / e.total) * 100);
        setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, progress } : u)));
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, progress: 100 } : u)));
          setTimeout(() => setUploads((prev) => prev.filter((u) => u.id !== id)), 1200);
          router.refresh();
        } else {
          setUploads((prev) =>
            prev.map((u) => (u.id === id ? { ...u, error: "Upload failed" } : u)),
          );
          toast.error("Upload failed", file.name);
        }
      };
      xhr.onerror = () => {
        setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, error: "Upload failed" } : u)));
        toast.error("Upload failed", file.name);
      };
      xhr.send(formData);
    },
    [projectId, roomId, moodboardId, kind, router],
  );

  function handleFiles(files: FileList | null) {
    if (!files) return;
    Array.from(files).forEach(uploadFile);
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors",
          dragging ? "border-primary bg-primary-soft" : "border-border bg-surface",
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-background text-ink-muted">
          <UploadCloud className="size-5" />
        </span>
        <div>
          <p className="text-body font-medium text-ink">Drag &amp; drop files here</p>
          <p className="text-small text-ink-muted">JPG, PNG, PDF, DWG up to 50MB each</p>
        </div>
        <button
          onClick={() => inputRef.current?.click()}
          className="rounded-button border border-border bg-surface px-4 py-2 text-small font-medium text-ink transition-colors hover:bg-background"
        >
          Browse Files
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {uploads.length > 0 && (
        <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-3">
          {uploads.map((u) => (
            <div key={u.id} className="flex items-center gap-3 px-2 py-1.5">
              <span className="min-w-0 flex-1 truncate text-small text-ink">{u.name}</span>
              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-border/60">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    u.error ? "bg-danger" : "bg-primary",
                  )}
                  style={{ width: `${u.progress}%` }}
                />
              </div>
              <span className="w-10 text-right text-caption text-ink-muted">
                {u.error ? "—" : `${u.progress}%`}
              </span>
              <button
                onClick={() => setUploads((prev) => prev.filter((f) => f.id !== u.id))}
                className="text-ink-muted hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
