import { Camera } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getProjectPhotos } from "@/server/file/service";
import { getRoomsByProject } from "@/server/room/service";
import { PhotoUploader } from "@/features/site-photos/components/photo-uploader";
import { PhotoGrid } from "@/features/site-photos/components/photo-grid";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectPhotosPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("photo.view", projectId);

  const [photos, canUpload, rooms] = await Promise.all([
    getProjectPhotos(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "photo.upload"),
    getRoomsByProject(membership.organizationId, projectId),
  ]);

  return (
    <div className="flex flex-col gap-5">
      {canUpload && <PhotoUploader projectId={projectId} rooms={rooms.map((r) => ({ id: r.id, name: r.name }))} />}

      {photos.length === 0 ? (
        <EmptyState
          icon={<Camera className="size-6" />}
          title="No site photos yet"
          description="Upload progress photos from site visits to keep everyone in the loop."
        />
      ) : (
        <PhotoGrid photos={photos} canDelete={canUpload} />
      )}
    </div>
  );
}
