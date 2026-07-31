import { CreateMoodboardDialog } from "@/features/moodboards/components/create-moodboard-dialog";
import { MoodboardCard, type MoodboardData } from "@/features/moodboards/components/moodboard-card";
import { EmptyState } from "@/components/common/empty-state";
import { Palette } from "lucide-react";

export function MoodboardSection({
  moodboards,
  projectId,
  roomId,
  canEdit,
  materialOptions,
  furnitureOptions,
}: {
  moodboards: MoodboardData[];
  projectId: string;
  roomId: string;
  canEdit: boolean;
  materialOptions: { id: string; name: string }[];
  furnitureOptions: { id: string; name: string }[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-semibold text-ink">Moodboard</h2>
        {canEdit && <CreateMoodboardDialog projectId={projectId} roomId={roomId} />}
      </div>

      {moodboards.length === 0 ? (
        <EmptyState
          icon={<Palette className="size-6" />}
          title="No moodboard yet"
          description="Add reference images, a color palette, and materials or furniture for this room."
          action={canEdit ? <CreateMoodboardDialog projectId={projectId} roomId={roomId} /> : undefined}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {moodboards.map((moodboard) => (
            <MoodboardCard
              key={moodboard.id}
              moodboard={moodboard}
              projectId={projectId}
              roomId={roomId}
              canEdit={canEdit}
              materialOptions={materialOptions}
              furnitureOptions={furnitureOptions}
            />
          ))}
        </div>
      )}
    </div>
  );
}
