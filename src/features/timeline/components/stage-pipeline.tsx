"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { updateRoomAction } from "@/features/rooms/actions/manage-room";
import { toast } from "@/stores/toast-store";
import { cn } from "@/lib/utils";
import type { ProjectStage } from "@/generated/prisma/enums";

const STAGES: ProjectStage[] = ["DESIGN", "PROCUREMENT", "EXECUTION", "FINISHING", "HANDOVER"];
const STAGE_LABEL: Record<ProjectStage, string> = {
  DESIGN: "Design",
  PROCUREMENT: "Procurement",
  EXECUTION: "Execution",
  FINISHING: "Finishing",
  HANDOVER: "Handover",
};

interface RoomRow {
  id: string;
  name: string;
  stage: ProjectStage;
}

export function StagePipeline({
  projectId,
  projectStage,
  rooms,
  canEdit,
}: {
  projectId: string;
  projectStage: ProjectStage;
  rooms: RoomRow[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const projectStageIndex = STAGES.indexOf(projectStage);

  function handleStageChange(roomId: string, stage: ProjectStage) {
    startTransition(async () => {
      try {
        await updateRoomAction(roomId, projectId, { stage });
        toast.success("Room stage updated");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Couldn't update room stage");
      }
    });
  }

  return (
    <Card className="flex flex-col gap-5 p-5">
      <div>
        <p className="text-small font-medium text-ink-secondary">Project Stage</p>
        <div className="mt-3 flex items-center gap-1">
          {STAGES.map((stage, i) => (
            <div key={stage} className="flex flex-1 items-center gap-1">
              <div
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  i <= projectStageIndex ? "bg-primary" : "bg-border",
                )}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-caption text-ink-muted">
          {STAGES.map((stage, i) => (
            <span key={stage} className={cn(i === projectStageIndex && "font-medium text-primary")}>
              {STAGE_LABEL[stage]}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-5">
        {STAGES.map((stage) => {
          const stageRooms = rooms.filter((r) => r.stage === stage);
          return (
            <div key={stage} className="flex flex-col gap-2">
              <p className="text-caption font-medium uppercase tracking-wide text-ink-muted">
                {STAGE_LABEL[stage]}
              </p>
              <div className="flex flex-col gap-1.5">
                {stageRooms.map((room) =>
                  canEdit ? (
                    <Select
                      key={room.id}
                      value={room.stage}
                      onValueChange={(v) => handleStageChange(room.id, v as ProjectStage)}
                    >
                      <SelectTrigger className="h-8 text-caption">
                        <SelectValue>{room.name}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {STAGES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {STAGE_LABEL[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div
                      key={room.id}
                      className="rounded-input border border-border bg-surface px-2.5 py-1.5 text-caption text-ink"
                    >
                      {room.name}
                    </div>
                  ),
                )}
                {stageRooms.length === 0 && <p className="text-caption text-ink-muted">—</p>}
              </div>
            </div>
          );
        })}
      </div>

      {isPending && <p className="text-caption text-ink-muted">Saving…</p>}
    </Card>
  );
}
