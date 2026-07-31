import { CalendarClock } from "lucide-react";
import { requirePortalPermission } from "@/server/auth/portal-session";
import { getMeetingsByProject } from "@/server/meeting/service";
import { MeetingsList } from "@/features/meetings/components/meetings-list";
import { EmptyState } from "@/components/common/empty-state";

export default async function PortalMeetingsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { organizationId } = await requirePortalPermission("meeting.view", projectId);

  const meetings = await getMeetingsByProject(organizationId, projectId);

  if (meetings.length === 0) {
    return (
      <EmptyState
        icon={<CalendarClock className="size-6" />}
        title="No meetings scheduled"
        description="Client walkthroughs and site reviews will show up here."
      />
    );
  }

  return <MeetingsList projectId={projectId} meetings={meetings} canManage={false} />;
}
