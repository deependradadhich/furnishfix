import { DoorOpen } from "lucide-react";
import { requireOrgMember } from "@/server/auth/session";
import { getRoomsByProject } from "@/server/room/service";
import { getOrganizationMembersLite } from "@/server/organization/service";
import { RoomsTable } from "@/features/rooms/components/rooms-table";
import { CreateRoomDialog } from "@/features/rooms/components/create-room-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectRoomsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { membership } = await requireOrgMember();
  const [rooms, members] = await Promise.all([
    getRoomsByProject(membership.organizationId, projectId),
    getOrganizationMembersLite(membership.organizationId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <CreateRoomDialog projectId={projectId} members={members} />
      </div>

      {rooms.length === 0 ? (
        <EmptyState
          icon={<DoorOpen className="size-6" />}
          title="No rooms yet"
          description="Break this project down by room to organize tasks and track progress room by room."
          action={<CreateRoomDialog projectId={projectId} members={members} />}
        />
      ) : (
        <RoomsTable projectId={projectId} rooms={rooms} />
      )}
    </div>
  );
}
