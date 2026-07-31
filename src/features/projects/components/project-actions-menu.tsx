"use client";

import { useTransition } from "react";
import { MoreHorizontal, Pencil, Copy, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { EditProjectDialog } from "@/features/projects/components/edit-project-dialog";
import { DeleteProjectDialog } from "@/features/projects/components/delete-project-dialog";
import {
  archiveProjectAction,
  unarchiveProjectAction,
  duplicateProjectAction,
} from "@/features/projects/actions/manage-project";
import { toast } from "@/stores/toast-store";
import type { ProjectStage } from "@/generated/prisma/enums";

export function ProjectActionsMenu({
  project,
  canManage,
  canDelete,
}: {
  project: {
    id: string;
    name: string;
    clientName: string;
    clientEmail: string | null;
    location: string | null;
    budget: number | null;
    stage: ProjectStage;
    archivedAt: Date | null;
  };
  canManage: boolean;
  canDelete: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  if (!canManage) return null;

  function handleArchiveToggle() {
    startTransition(async () => {
      try {
        if (project.archivedAt) {
          await unarchiveProjectAction(project.id);
          toast.success("Project restored");
        } else {
          await archiveProjectAction(project.id);
          toast.success("Project archived");
        }
      } catch {
        toast.error("Couldn't update project");
      }
    });
  }

  function handleDuplicate() {
    startTransition(async () => {
      try {
        await duplicateProjectAction(project.id);
      } catch (err) {
        if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
          toast.error("Couldn't duplicate project");
        }
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        className="flex size-10 items-center justify-center rounded-button border border-border text-ink-secondary transition-colors hover:bg-background disabled:opacity-50"
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditProjectDialog
          project={project}
          trigger={
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <Pencil className="size-4" />
              Edit details
            </DropdownMenuItem>
          }
        />
        <DropdownMenuItem onSelect={handleDuplicate}>
          <Copy className="size-4" />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleArchiveToggle}>
          {project.archivedAt ? (
            <>
              <ArchiveRestore className="size-4" />
              Restore
            </>
          ) : (
            <>
              <Archive className="size-4" />
              Archive
            </>
          )}
        </DropdownMenuItem>
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DeleteProjectDialog
              projectId={project.id}
              projectName={project.name}
              trigger={
                <DropdownMenuItem variant="danger" onSelect={(e) => e.preventDefault()}>
                  <Trash2 className="size-4" />
                  Delete project
                </DropdownMenuItem>
              }
            />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
