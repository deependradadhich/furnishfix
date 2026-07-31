"use client";

import { useTransition } from "react";
import { FileText, FileImage, FileArchive, File as FileIcon, Trash2, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { formatRelativeTime } from "@/lib/format";
import { deleteFileAction } from "@/features/files/actions/delete-file";
import { toast } from "@/stores/toast-store";
import { cn } from "@/lib/utils";

function iconFor(mimeType: string) {
  if (mimeType.startsWith("image/")) return { Icon: FileImage, color: "text-info bg-info-soft" };
  if (mimeType === "application/pdf") return { Icon: FileText, color: "text-danger bg-danger-soft" };
  if (mimeType.includes("zip") || mimeType.includes("compressed"))
    return { Icon: FileArchive, color: "text-warning bg-warning-soft" };
  if (mimeType.includes("sheet") || mimeType.includes("excel"))
    return { Icon: FileText, color: "text-success bg-success-soft" };
  return { Icon: FileIcon, color: "text-ink-muted bg-background" };
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface DocumentCardData {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: Date;
  uploadedBy: { name: string; image: string | null };
  project?: { id: string; name: string } | null;
  room?: { id: string; name: string } | null;
}

export function DocumentCard({ file }: { file: DocumentCardData }) {
  const [isPending, startTransition] = useTransition();
  const { Icon, color } = iconFor(file.mimeType);

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteFileAction(file.id);
        toast.success("File deleted");
      } catch {
        toast.error("Couldn't delete file");
      }
    });
  }

  return (
    <Card className="flex items-center gap-3 p-4">
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", color)}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-medium text-ink">{file.filename}</p>
        <p className="truncate text-small text-ink-muted">
          {file.room?.name ?? file.project?.name ?? "General"} · {formatSize(file.size)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden items-center gap-1.5 text-small text-ink-muted sm:flex">
          <Avatar name={file.uploadedBy.name} image={file.uploadedBy.image} size="xs" />
          {formatRelativeTime(file.createdAt)}
        </div>
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-background hover:text-ink"
        >
          <Download className="size-4" />
        </a>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-50"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </Card>
  );
}
