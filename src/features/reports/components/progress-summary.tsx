import { Card } from "@/components/ui/card";
import type { ProjectStage, TaskStatus } from "@/generated/prisma/enums";

const STAGE_LABEL: Record<ProjectStage, string> = {
  DESIGN: "Design",
  PROCUREMENT: "Procurement",
  EXECUTION: "Execution",
  FINISHING: "Finishing",
  HANDOVER: "Handover",
};

const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  OVERDUE: "Overdue",
};

export interface ProgressSummaryData {
  roomsByStage: Partial<Record<ProjectStage, number>>;
  tasksByStatus: Partial<Record<TaskStatus, number>>;
  roomCount: number;
  taskCount: number;
}

export function ProgressSummary({ data }: { data: ProgressSummaryData }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card className="flex flex-col gap-2 p-5">
        <p className="text-small font-medium text-ink-secondary">Rooms by Stage ({data.roomCount} total)</p>
        <div className="flex flex-col divide-y divide-border">
          {(Object.keys(STAGE_LABEL) as ProjectStage[]).map((stage) => (
            <div key={stage} className="flex items-center justify-between py-2 text-small">
              <span className="text-ink-muted">{STAGE_LABEL[stage]}</span>
              <span className="font-medium text-ink">{data.roomsByStage[stage] ?? 0}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-2 p-5">
        <p className="text-small font-medium text-ink-secondary">Tasks by Status ({data.taskCount} total)</p>
        <div className="flex flex-col divide-y divide-border">
          {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((status) => (
            <div key={status} className="flex items-center justify-between py-2 text-small">
              <span className="text-ink-muted">{TASK_STATUS_LABEL[status]}</span>
              <span className="font-medium text-ink">{data.tasksByStatus[status] ?? 0}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
