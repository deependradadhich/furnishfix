import { FileText, FileImage, FileArchive, File as FileIcon, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

function iconFor(mimeType: string) {
  if (mimeType.startsWith("image/")) return { Icon: FileImage, color: "text-info bg-info-soft" };
  if (mimeType === "application/pdf") return { Icon: FileText, color: "text-danger bg-danger-soft" };
  if (mimeType.includes("zip") || mimeType.includes("compressed"))
    return { Icon: FileArchive, color: "text-warning bg-warning-soft" };
  return { Icon: FileIcon, color: "text-ink-muted bg-background" };
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface PortalDocument {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: Date;
  uploadedBy: { name: string };
  room?: { id: string; name: string } | null;
}

export function DocumentList({ files }: { files: PortalDocument[] }) {
  return (
    <div className="flex flex-col gap-2">
      {files.map((file) => {
        const { Icon, color } = iconFor(file.mimeType);
        return (
          <Card key={file.id} className="flex items-center gap-3 p-4">
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", color)}>
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-body font-medium text-ink">{file.filename}</p>
              <p className="truncate text-small text-ink-muted">
                {file.room?.name ?? "General"} · {formatSize(file.size)} · {file.uploadedBy.name} ·{" "}
                {formatRelativeTime(file.createdAt)}
              </p>
            </div>
            <a
              href={file.url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-lg p-2 text-ink-muted transition-colors hover:bg-background hover:text-ink"
            >
              <Download className="size-4" />
            </a>
          </Card>
        );
      })}
    </div>
  );
}
