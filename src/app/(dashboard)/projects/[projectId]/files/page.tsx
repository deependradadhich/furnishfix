import { FileText } from "lucide-react";
import { requireOrgMember } from "@/server/auth/session";
import { getAttachmentsByProject } from "@/server/file/service";
import { UploadDropzone } from "@/features/files/components/upload-dropzone";
import { DocumentCard } from "@/features/files/components/document-card";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectFilesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { membership } = await requireOrgMember();
  const files = await getAttachmentsByProject(membership.organizationId, projectId);

  return (
    <div className="flex flex-col gap-5">
      <UploadDropzone projectId={projectId} />

      {files.length === 0 ? (
        <EmptyState
          icon={<FileText className="size-6" />}
          title="No files yet"
          description="Site photos, drawings, and documents for this project will show up here."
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
