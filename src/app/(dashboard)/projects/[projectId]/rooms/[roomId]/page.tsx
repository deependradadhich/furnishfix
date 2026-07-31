import { notFound } from "next/navigation";
import { requireOrgMember } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getRoomById } from "@/server/room/service";
import { getOrganizationMembersLite } from "@/server/organization/service";
import { getMoodboardsByRoomWithDetails } from "@/server/moodboard/service";
import { getMaterials } from "@/server/material/service";
import { getFurnitureList } from "@/server/furniture/service";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StageBadge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { TaskList } from "@/features/tasks/components/task-list";
import { CreateTaskDialog } from "@/features/tasks/components/create-task-dialog";
import { MoodboardSection } from "@/features/moodboards/components/moodboard-section";

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; roomId: string }>;
}) {
  const { projectId, roomId } = await params;
  const { session, membership } = await requireOrgMember();
  const [room, members, moodboards, materials, furniture, canEditDesign] = await Promise.all([
    getRoomById(membership.organizationId, roomId),
    getOrganizationMembersLite(membership.organizationId),
    getMoodboardsByRoomWithDetails(membership.organizationId, roomId),
    getMaterials(membership.organizationId),
    getFurnitureList(membership.organizationId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "design.edit"),
  ]);

  if (!room || room.projectId !== projectId) notFound();

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumbs
        items={[
          { label: "Projects", href: "/projects" },
          { label: room.project.name, href: `/projects/${projectId}` },
          { label: "Rooms", href: `/projects/${projectId}/rooms` },
          { label: room.name },
        ]}
      />

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="text-h2 font-bold text-ink">{room.name}</h1>
          <div className="mt-1 flex items-center gap-2">
            <StageBadge stage={room.stage} />
            {room.designer && (
              <span className="flex items-center gap-1.5 text-small text-ink-muted">
                <Avatar name={room.designer.name} image={room.designer.image} size="xs" />
                {room.designer.name}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-40">
            <ProgressBar value={room.progress} />
          </div>
          <span className="text-h4 font-semibold text-ink">{room.progress}%</span>
        </div>
      </Card>

      <MoodboardSection
        moodboards={moodboards}
        projectId={projectId}
        roomId={roomId}
        canEdit={canEditDesign}
        materialOptions={materials}
        furnitureOptions={furniture}
      />

      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-semibold text-ink">Tasks</h2>
        <CreateTaskDialog projectId={projectId} roomId={room.id} members={members} />
      </div>

      <TaskList tasks={room.tasks} />
    </div>
  );
}
