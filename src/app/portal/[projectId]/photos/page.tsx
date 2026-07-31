import { Camera } from "lucide-react";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getProjectPhotos } from "@/server/file/service";
import { PhotoGrid } from "@/features/site-photos/components/photo-grid";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalPhotosPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalPermission("photo.view", projectId);

  const photos = await getProjectPhotos(organizationId, projectId);

  if (photos.length === 0) {
    return (
      <EmptyState
        icon={<Camera className="size-6" />}
        title="No site photos yet"
        description="Progress photos from site visits will show up here."
      />
    );
  }

  return <PhotoGrid photos={photos} canDelete={false} />;
}
