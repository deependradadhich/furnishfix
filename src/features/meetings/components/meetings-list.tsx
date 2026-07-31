"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, MapPin, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/format";
import { deleteMeetingAction } from "@/features/meetings/actions/manage-meeting";
import { toast } from "@/stores/toast-store";

interface MeetingRow {
  id: string;
  title: string;
  description: string | null;
  scheduledAt: Date;
  location: string | null;
  createdBy: { name: string };
}

export function MeetingsList({
  projectId,
  meetings,
  canManage,
}: {
  projectId: string;
  meetings: MeetingRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete(meetingId: string) {
    startTransition(async () => {
      try {
        await deleteMeetingAction(projectId, meetingId);
        toast.success("Meeting cancelled");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Couldn't cancel meeting");
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {meetings.map((m) => {
        const past = new Date(m.scheduledAt) < new Date();
        return (
          <Card key={m.id} className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-body font-medium text-ink">{m.title}</p>
                {past && <Badge variant="neutral">Past</Badge>}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-ink-muted">
                <span className="flex items-center gap-1.5">
                  <CalendarClock className="size-3.5" />
                  {formatDateTime(m.scheduledAt)}
                </span>
                {m.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5" />
                    {m.location}
                  </span>
                )}
              </div>
              {m.description && <p className="mt-2 text-small text-ink-secondary">{m.description}</p>}
              <p className="mt-2 text-caption text-ink-muted">Scheduled by {m.createdBy.name}</p>
            </div>
            {canManage && (
              <button
                onClick={() => handleDelete(m.id)}
                disabled={isPending}
                className="shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                title="Cancel meeting"
              >
                <Trash2 className="size-3.5" />
              </button>
            )}
          </Card>
        );
      })}
    </div>
  );
}
