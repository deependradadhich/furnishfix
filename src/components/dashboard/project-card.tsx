import Link from "next/link";
import { MapPin, ListChecks, DoorOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StageBadge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { AvatarStack } from "@/components/ui/avatar";
import { formatRelativeTime } from "@/lib/format";
import type { ProjectStage } from "@/generated/prisma/enums";

export interface ProjectCardData {
  id: string;
  name: string;
  clientName: string;
  location: string | null;
  stage: ProjectStage;
  progress: number;
  roomsCount: number;
  tasksCount: number;
  updatedAt: Date;
  team: { id: string; name: string; image: string | null }[];
}

export function ProjectCard({ project }: { project: ProjectCardData }) {
  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="flex h-full flex-col gap-4 p-5 transition-shadow hover:shadow-elevated">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-h4 font-semibold text-ink">{project.name}</h3>
            <p className="truncate text-small text-ink-muted">{project.clientName}</p>
          </div>
          <StageBadge stage={project.stage} />
        </div>

        {project.location && (
          <div className="flex items-center gap-1.5 text-small text-ink-muted">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{project.location}</span>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-small">
            <span className="text-ink-muted">Overall Progress</span>
            <span className="font-medium text-ink">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} />
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-3 text-small text-ink-muted">
            <span className="flex items-center gap-1">
              <DoorOpen className="size-3.5" />
              {project.roomsCount}
            </span>
            <span className="flex items-center gap-1">
              <ListChecks className="size-3.5" />
              {project.tasksCount}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {project.team.length > 0 && <AvatarStack people={project.team} max={3} />}
            <span className="text-caption text-ink-muted">
              {formatRelativeTime(project.updatedAt)}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
