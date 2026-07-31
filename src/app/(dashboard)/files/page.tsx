import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { requireOrgMember } from "@/server/auth/session";
import { getAttachmentsByOrganization } from "@/server/file/service";
import { UploadDropzone } from "@/features/files/components/upload-dropzone";
import { DocumentCard } from "@/features/files/components/document-card";
import { EmptyState } from "@/components/common/empty-state";

export const metadata: Metadata = { title: "Files — FurnishFix" };

export default async function FilesPage() {
  const { membership } = await requireOrgMember();
  const files = await getAttachmentsByOrganization(membership.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Files</h1>
        <p className="text-body text-ink-muted">Every file uploaded across your projects.</p>
      </div>

      <UploadDropzone />

      {files.length === 0 ? (
        <EmptyState
          icon={<FileText className="size-6" />}
          title="No files yet"
          description="Upload site photos, drawings, and documents to keep everything in one place."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {files.map((file) => (
            <DocumentCard key={file.id} file={file} />
          ))}
        </div>
      )}
    </div>
  );
}
