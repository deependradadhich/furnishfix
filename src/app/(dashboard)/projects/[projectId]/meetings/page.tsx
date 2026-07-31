import { CalendarClock } from "lucide-react";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getMeetingsByProject } from "@/server/meeting/service";
import { MeetingsList } from "@/features/meetings/components/meetings-list";
import { MeetingFormDialog } from "@/features/meetings/components/meeting-form-dialog";
import { EmptyState } from "@/components/common/empty-state";

export default async function ProjectMeetingsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("meeting.view", projectId);

  const [meetings, canManage] = await Promise.all([
    getMeetingsByProject(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "meeting.manage"),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        {canManage && <MeetingFormDialog projectId={projectId} />}
      </div>

      {meetings.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="size-6" />}
          title="No meetings scheduled"
          description="Schedule a client walkthrough, site review, or team sync for this project."
          action={canManage ? <MeetingFormDialog projectId={projectId} /> : undefined}
        />
      ) : (
        <MeetingsList projectId={projectId} meetings={meetings} canManage={canManage} />
      )}
    </div>
  );
}
