import { FileText } from "lucide-react";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getUserProjectPermissions } from "@/server/authorization/permission-service";
import { getAttachmentsByProject } from "@/server/file/service";
import { UploadDropzone } from "@/features/files/components/upload-dropzone";
import { DocumentList } from "@/components/portal/document-list";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalDocumentsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, organizationId } = await requirePortalPermission("document.view", projectId);

  const [files, permissions] = await Promise.all([
    getAttachmentsByProject(organizationId, projectId),
    getUserProjectPermissions(session.user.id, projectId),
  ]);
  const canUpload = permissions.has("document.upload");

  return (
    <div className="flex flex-col gap-5">
      {canUpload && <UploadDropzone projectId={projectId} />}

      {files.length === 0 ? (
        <EmptyState
          icon={<FileText className="size-6" />}
          title="No documents yet"
          description="Files shared for this project will show up here."
        />
      ) : (
        <DocumentList files={files} />
      )}
    </div>
  );
}
